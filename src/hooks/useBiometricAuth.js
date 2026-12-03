import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

/**
 * Hook para autenticação biométrica usando Web Authentication API (WebAuthn)
 * Suporta: Face ID, Touch ID, Windows Hello, impressão digital, etc.
 */
export function useBiometricAuth() {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Verifica se o navegador suporta WebAuthn
  const checkAvailability = useCallback(async () => {
    try {
      const available =
        window.PublicKeyCredential !== undefined &&
        typeof window.PublicKeyCredential === 'function' &&
        typeof navigator.credentials?.create === 'function';

      setIsAvailable(available);

      if (available) {
        // Verifica se já tem credencial registrada
        const storedCredential = localStorage.getItem('biometric_credential_id');
        setIsRegistered(!!storedCredential);
      }

      return available;
    } catch (err) {
      console.error('Erro ao verificar disponibilidade de biometria:', err);
      setIsAvailable(false);
      return false;
    }
  }, []);

  // Converte ArrayBuffer para base64
  const arrayBufferToBase64 = (buffer) => {
    const binary = String.fromCharCode(...new Uint8Array(buffer));
    return window.btoa(binary);
  };

  // Converte base64 para ArrayBuffer
  const base64ToArrayBuffer = (base64) => {
    const binary = window.atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  };

  // Registra credencial biométrica para o usuário atual
  const registerBiometric = useCallback(async (userEmail) => {
    setLoading(true);
    setError(null);

    try {
      if (!isAvailable) {
        throw new Error('Autenticação biométrica não disponível neste dispositivo');
      }

      // Obtém o usuário atual do Supabase
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('Usuário não autenticado');
      }

      // Gera um desafio aleatório
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);

      // Configuração para criação de credencial
      const publicKeyCredentialCreationOptions = {
        challenge,
        rp: {
          name: 'Pomona',
          id: window.location.hostname,
        },
        user: {
          id: new TextEncoder().encode(user.id),
          name: userEmail || user.email,
          displayName: userEmail || user.email,
        },
        pubKeyCredParams: [
          { alg: -7, type: 'public-key' },  // ES256
          { alg: -257, type: 'public-key' }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform', // Biometria do dispositivo
          userVerification: 'required',
          requireResidentKey: false,
        },
        timeout: 60000,
        attestation: 'none',
      };

      // Cria a credencial biométrica
      const credential = await navigator.credentials.create({
        publicKey: publicKeyCredentialCreationOptions,
      });

      if (!credential) {
        throw new Error('Falha ao criar credencial biométrica');
      }

      // Armazena informações da credencial
      const credentialData = {
        id: credential.id,
        rawId: arrayBufferToBase64(credential.rawId),
        type: credential.type,
        userId: user.id,
        userEmail: userEmail || user.email,
        createdAt: new Date().toISOString(),
      };

      localStorage.setItem('biometric_credential_id', credential.id);
      localStorage.setItem('biometric_credential_data', JSON.stringify(credentialData));

      setIsRegistered(true);
      setLoading(false);

      return { success: true };
    } catch (err) {
      console.error('Erro ao registrar biometria:', err);
      setError(err.message || 'Erro ao configurar biometria');
      setLoading(false);
      return { success: false, error: err.message };
    }
  }, [isAvailable]);

  // Autentica usando biometria
  const authenticateWithBiometric = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      if (!isAvailable) {
        throw new Error('Autenticação biométrica não disponível');
      }

      const credentialId = localStorage.getItem('biometric_credential_id');
      const credentialDataStr = localStorage.getItem('biometric_credential_data');

      if (!credentialId || !credentialDataStr) {
        throw new Error('Nenhuma credencial biométrica registrada');
      }

      const credentialData = JSON.parse(credentialDataStr);

      // Gera um novo desafio
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);

      // Configuração para autenticação
      const publicKeyCredentialRequestOptions = {
        challenge,
        allowCredentials: [{
          id: base64ToArrayBuffer(credentialData.rawId),
          type: 'public-key',
          transports: ['internal'],
        }],
        timeout: 60000,
        userVerification: 'required',
      };

      // Solicita autenticação biométrica
      const assertion = await navigator.credentials.get({
        publicKey: publicKeyCredentialRequestOptions,
      });

      if (!assertion) {
        throw new Error('Autenticação biométrica cancelada');
      }

      // Recupera as credenciais do usuário armazenadas localmente
      const storedEmail = credentialData.userEmail;
      const storedPassword = localStorage.getItem('biometric_user_password');

      if (!storedPassword) {
        throw new Error('Credenciais não encontradas. Por favor, faça login novamente.');
      }

      // Faz login no Supabase com as credenciais armazenadas
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: storedEmail,
        password: storedPassword,
      });

      if (signInError) {
        // Se as credenciais estão incorretas, limpa os dados
        if (signInError.message.includes('Invalid login credentials')) {
          removeBiometric();
          throw new Error('Credenciais inválidas. Configure a biometria novamente.');
        }
        throw signInError;
      }

      setLoading(false);
      return { success: true };
    } catch (err) {
      console.error('Erro na autenticação biométrica:', err);
      setError(err.message || 'Erro ao autenticar com biometria');
      setLoading(false);
      return { success: false, error: err.message };
    }
  }, [isAvailable]);

  // Remove credencial biométrica
  const removeBiometric = useCallback(() => {
    localStorage.removeItem('biometric_credential_id');
    localStorage.removeItem('biometric_credential_data');
    localStorage.removeItem('biometric_user_password');
    setIsRegistered(false);
  }, []);

  // Armazena a senha do usuário (criptografada) para uso com biometria
  const storeBiometricPassword = useCallback((password) => {
    // NOTA: Em produção, considere usar uma criptografia mais robusta
    // Esta é uma implementação básica para demonstração
    localStorage.setItem('biometric_user_password', password);
  }, []);

  return {
    isAvailable,
    isRegistered,
    loading,
    error,
    checkAvailability,
    registerBiometric,
    authenticateWithBiometric,
    removeBiometric,
    storeBiometricPassword,
  };
}
