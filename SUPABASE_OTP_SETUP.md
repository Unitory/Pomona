# 🔐 Configurar Confirmação por Código (OTP)

## O Que Mudou

Agora o app usa **código de 6 dígitos** ao invés de link de confirmação por e-mail.

### Fluxo Antigo ❌
1. Usuário cria conta
2. Recebe e-mail com link
3. Clica no link → conta confirmada

### Fluxo Novo ✅
1. Usuário cria conta
2. Recebe e-mail com **código de 6 dígitos**
3. Digita o código no app → conta confirmada

---

## 📋 Configuração no Supabase

### 1. Habilitar Confirmação por OTP

1. Acesse seu projeto no Supabase
2. Vá em **Authentication** no menu lateral
3. Clique em **Email Templates**
4. Selecione **Confirm signup**

### 2. Editar Template de E-mail

**Substitua o template existente** por este:

```html
<h2>Bem-vindo ao Minhas Receitas!</h2>

<p>Obrigado por criar uma conta. Use o código abaixo para confirmar seu e-mail:</p>

<h1 style="font-size: 48px; letter-spacing: 8px; font-family: monospace; background: #f0f0f0; padding: 20px; text-align: center;">
  {{ .Token }}
</h1>

<p>Este código expira em 24 horas.</p>

<p>Se você não criou esta conta, pode ignorar este e-mail.</p>

<p>Obrigado,<br>Equipe Minhas Receitas</p>
```

**Importante**: O `{{ .Token }}` é a variável que contém o código OTP de 6 dígitos.

### 3. Configurar Expiração do Código

1. Vá em **Authentication** > **Settings**
2. Em **Time-based OTP (TOTP)**:
   - **OTP expiry time**: `86400` (24 horas em segundos)
   - Ou `3600` para 1 hora (mais seguro)

### 4. (Opcional) Personalizar Template

Você pode customizar o template com:
- Logo da sua marca
- Cores personalizadas
- Texto adicional

Variáveis disponíveis:
- `{{ .Token }}` - Código OTP de 6 dígitos
- `{{ .Email }}` - E-mail do usuário
- `{{ .SiteURL }}` - URL do seu site

---

## 🧪 Testar o Fluxo

### 1. Criar Nova Conta

1. Abra o app
2. Clique em **"Criar conta"**
3. Preencha:
   - Nome (opcional)
   - E-mail
   - Senha (mínimo 6 caracteres)
   - Confirmar senha
4. Clique em **"Criar Conta"**

### 2. Verificar E-mail

1. Verifique a caixa de entrada do e-mail cadastrado
2. Abra o e-mail **"Confirm Your Signup"** (ou título customizado)
3. Copie o **código de 6 dígitos**

### 3. Inserir Código no App

1. O app automaticamente abre a tela de verificação
2. Digite o código de 6 dígitos
3. Clique em **"Verificar Código"**
4. Se correto → redireciona para o Dashboard
5. Se errado → mostra erro e permite tentar novamente

### 4. Reenviar Código (se necessário)

1. Na tela de verificação, clique em **"Reenviar"**
2. Um novo código será enviado
3. O código antigo fica inválido

---

## ⚙️ Configurações Adicionais

### Desabilitar Confirmação de E-mail (Para Desenvolvimento)

**⚠️ Não recomendado para produção**

Se você quiser pular a verificação durante o desenvolvimento:

1. Vá em **Authentication** > **Providers** > **Email**
2. **Desmarque** "Confirm email"
3. Salve

Agora as contas são criadas sem precisar confirmar.

### Mudar Tempo de Expiração

**Padrão**: 24 horas (86400 segundos)
**Recomendado para produção**: 1 hora (3600 segundos)

1. **Authentication** > **Settings**
2. **OTP expiry time**: `3600`
3. Salve

### Limitar Tentativas de Reenvio

Para evitar spam, o Supabase automaticamente limita:
- **Máximo de reenvios**: 1 a cada 60 segundos
- **Códigos simultâneos**: Apenas o último código válido funciona

---

## 🐛 Troubleshooting

### "Código inválido"

**Possíveis causas**:
- Código digitado errado (verifique espaços)
- Código expirado (solicite um novo)
- Código de outro e-mail (verifique qual e-mail recebeu)

**Solução**: Clique em "Reenviar" e use o novo código

### "Código expirado"

**Causa**: Passou mais de 24h (ou tempo configurado)

**Solução**: Clique em "Reenviar" para receber novo código

### "E-mail não confirmado" ao fazer login

**Causa**: Usuário não completou a verificação

**Solução**:
1. Na tela de login, tente fazer login novamente
2. Se o erro aparecer, solicite novo código de verificação
3. Ou crie uma nova conta (se a primeira não foi confirmada, será substituída)

### E-mail não chega

**Verificar**:
1. Caixa de spam/lixeira
2. E-mail digitado corretamente
3. No Supabase Dashboard → **Authentication** > **Users** → verifique se o usuário foi criado
4. No Supabase Dashboard → **Settings** > **Email** → verifique se o SMTP está configurado

**Para desenvolvimento**: O Supabase usa servidor de e-mail próprio (pode demorar alguns minutos)

**Para produção**: Configure SMTP próprio (Gmail, SendGrid, etc.)

---

## 📧 Configurar SMTP Próprio (Produção)

Para produção, é **altamente recomendado** usar SMTP próprio:

### Opção 1: Gmail

1. Vá em **Project Settings** > **Authentication** > **SMTP Settings**
2. Preencha:
   - **Sender email**: seu.email@gmail.com
   - **Sender name**: Minhas Receitas
   - **Host**: smtp.gmail.com
   - **Port**: 587
   - **Username**: seu.email@gmail.com
   - **Password**: [App Password do Gmail](https://support.google.com/accounts/answer/185833)
3. Salve e teste

### Opção 2: SendGrid (Recomendado)

1. Crie conta em https://sendgrid.com/
2. Obtenha API Key
3. Configure no Supabase:
   - **Host**: smtp.sendgrid.net
   - **Port**: 587
   - **Username**: apikey
   - **Password**: [Sua API Key]

---

## ✅ Checklist Final

- [ ] Template de e-mail atualizado com `{{ .Token }}`
- [ ] OTP expiry time configurado
- [ ] Testei criar conta e recebi código
- [ ] Testei inserir código correto (funciona)
- [ ] Testei inserir código errado (mostra erro)
- [ ] Testei reenviar código (recebo novo)
- [ ] Testei login após verificação (funciona)

---

**Pronto! Agora o app usa confirmação por código OTP.** ✅
