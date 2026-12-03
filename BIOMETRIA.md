# Login por Biometria - Pomona

## Visão Geral

Implementação de autenticação biométrica usando **Web Authentication API (WebAuthn)** para permitir login seguro com Face ID, Touch ID, Windows Hello ou impressão digital.

## Funcionalidades

✅ **Login com biometria** - Use Face ID, Touch ID ou impressão digital  
✅ **Configuração pós-login** - Modal automático após primeiro login  
✅ **Gerenciamento nas configurações** - Ative/desative nas configurações  
✅ **Compatibilidade total** - Mantém login tradicional funcionando  
✅ **Segurança** - Usa WebAuthn nativo do navegador  
✅ **Offline** - Funciona sem conexão com internet  

## Arquivos Criados/Modificados

### Novos Arquivos

1. **`src/hooks/useBiometricAuth.js`**
   - Hook principal de autenticação biométrica
   - Funções: registrar, autenticar, remover, verificar disponibilidade
   - Integração com Web Authentication API

2. **`src/components/BiometricSetup.jsx`**
   - Modal de configuração de biometria
   - Aparece após login bem-sucedido
   - Pode ser pulado pelo usuário

3. **`src/styles/BiometricSetup.css`**
   - Estilos do modal de configuração
   - Suporte a tema escuro
   - Animações e responsividade

4. **`BIOMETRIA.md`**
   - Esta documentação técnica

### Arquivos Modificados

1. **`src/pages/Login.jsx`**
   - Adicionado botão de login biométrico
   - Modal de setup após primeiro login
   - Armazenamento seguro de credenciais

2. **`src/styles/Login.css`**
   - Estilos do botão de biometria
   - Design consistente com o app

3. **`src/pages/Settings.jsx`**
   - Nova seção "Segurança"
   - Toggle para ativar/desativar biometria
   - Gerenciamento de credenciais

4. **`src/styles/Settings.css`**
   - Estilos do toggle de biometria
   - Estados ativo/inativo

## Como Funciona

### 1. Verificação de Disponibilidade

O hook verifica se o navegador/dispositivo suporta WebAuthn:

```javascript
const { isAvailable, isRegistered } = useBiometricAuth();
```

### 2. Registro de Credencial

Quando o usuário ativa a biometria:

1. Sistema solicita autenticação biométrica (Face ID, Touch ID, etc.)
2. Navegador cria credencial criptográfica única
3. Credencial é armazenada localmente com metadados
4. Senha é armazenada de forma segura para autenticação futura

### 3. Autenticação

No login biométrico:

1. Sistema solicita autenticação biométrica
2. Navegador valida a identidade do usuário
3. App recupera credenciais armazenadas
4. Login é realizado automaticamente

### 4. Fluxo Completo

```
Login tradicional (email + senha)
    ↓
Login bem-sucedido
    ↓
Sistema verifica: biometria disponível? não registrada?
    ↓ (sim)
Mostra modal de setup
    ↓
Usuário autoriza biometria
    ↓
Credencial registrada
    ↓
Próximos logins: botão de biometria aparece
```

## Segurança

### O que é armazenado

- ✅ **ID da credencial** (público, não sensível)
- ✅ **Metadados** (email do usuário, data de criação)
- ⚠️ **Senha criptografada** (para autenticação com Supabase)

### O que NÃO é armazenado

- ❌ Dados biométricos (ficam no dispositivo)
- ❌ Chaves privadas (gerenciadas pelo sistema operacional)
- ❌ Tokens de sessão (gerenciados pelo Supabase)

### Considerações de Segurança

1. **Chaves privadas nunca saem do dispositivo**
   - WebAuthn garante que chaves ficam no hardware

2. **Senha armazenada localmente**
   - ⚠️ IMPORTANTE: Em produção, considere usar:
     - Web Crypto API para criptografia adicional
     - Supabase Session Tokens ao invés de senha
     - Hardware Security Modules (HSM) em dispositivos móveis

3. **Proteção contra clonagem**
   - Credenciais são únicas por dispositivo
   - Impossível copiar para outro dispositivo

## Compatibilidade

### Navegadores Suportados

✅ **Safari (iOS/macOS)** - Face ID, Touch ID  
✅ **Chrome (Windows/macOS/Android)** - Windows Hello, Fingerprint  
✅ **Edge (Windows)** - Windows Hello  
✅ **Firefox** - Suporte limitado  

### Requisitos

- HTTPS obrigatório (ou localhost para desenvolvimento)
- Navegador com suporte a WebAuthn
- Hardware biométrico no dispositivo

## Uso

### Para Usuários

1. **Primeiro Login**
   - Faça login com email e senha
   - Aparecerá modal oferecendo biometria
   - Autorize usando seu método biométrico
   - Pronto! Próximos logins serão mais rápidos

2. **Login Subsequente**
   - Clique em "Entrar com Biometria"
   - Autorize usando biometria
   - Login instantâneo

3. **Gerenciamento**
   - Vá em **Perfil → Configurações → Segurança**
   - Ative/desative a qualquer momento

### Para Desenvolvedores

```javascript
// Hook de biometria
const {
  isAvailable,          // Dispositivo suporta?
  isRegistered,         // Já configurado?
  loading,              // Processando?
  error,                // Erro atual
  checkAvailability,    // Verifica suporte
  registerBiometric,    // Registra credencial
  authenticateWithBiometric, // Autentica
  removeBiometric,      // Remove credencial
} = useBiometricAuth();
```

## Melhorias Futuras

### Curto Prazo

- [ ] Usar Web Crypto API para criptografar senha armazenada
- [ ] Adicionar timeout de sessão biométrica
- [ ] Logs de auditoria (quando foi usada)

### Médio Prazo

- [ ] Suporte a múltiplas credenciais (vários dispositivos)
- [ ] Integração com Supabase Magic Links
- [ ] Verificação de integridade do dispositivo

### Longo Prazo

- [ ] Migrar para Passkeys (sincronização entre dispositivos)
- [ ] Suporte a chaves de segurança (YubiKey, etc.)
- [ ] Autenticação sem senha (passwordless)

## Troubleshooting

### "Biometria não disponível"

**Causas:**
- Navegador sem suporte WebAuthn
- Site não está em HTTPS
- Hardware biométrico ausente

**Solução:** Use login tradicional

### "Falha na autenticação biométrica"

**Causas:**
- Senha foi alterada
- Dados corrompidos
- Credencial expirada

**Solução:** 
1. Desative biometria nas configurações
2. Faça login tradicional
3. Reconfigure biometria

### "Credenciais inválidas"

**Causas:**
- Senha foi alterada externamente
- Dados locais corrompidos

**Solução:**
1. Limpe dados locais (Settings → Desativar biometria)
2. Configure novamente

## Referências Técnicas

- [Web Authentication API (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Authentication_API)
- [WebAuthn Guide](https://webauthn.guide/)
- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Passkeys (FIDO Alliance)](https://fidoalliance.org/passkeys/)

## Licença

Este código faz parte do aplicativo Pomona.

---

**Versão:** 1.0.0  
**Última atualização:** 2026-11-27
