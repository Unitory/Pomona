# 🔧 Configuração do Supabase - Passo a Passo

## 1. Criar o Schema do Banco de Dados

1. Acesse seu projeto no dashboard do Supabase: https://supabase.com/dashboard
2. No menu lateral, clique em **SQL Editor**
3. Clique em **New Query** (ou use o botão "+")
4. Abra o arquivo `supabase/schema.sql` deste projeto
5. **Copie TODO o conteúdo** do arquivo
6. **Cole** no editor SQL do Supabase
7. Clique em **Run** (ou pressione Ctrl/Cmd + Enter)

✅ Isso irá criar:
- Todas as 6 tabelas (categorias, ocasioes, receitas, ingredientes, passos, equivalencias)
- Todos os índices para performance
- Todas as políticas de Row Level Security (RLS)
- Seeds de categorias (8 itens) e ocasiões (8 itens)
- Function + Trigger que cria equivalências padrão para novos usuários

## 2. Verificar se Tudo Foi Criado

### Verificar Tabelas:
1. Vá em **Table Editor** no menu lateral
2. Você deve ver 6 tabelas:
   - `categorias`
   - `ocasioes`
   - `receitas`
   - `ingredientes`
   - `passos`
   - `equivalencias`

### Verificar Seeds:
1. Clique na tabela **categorias**
2. Você deve ver 8 registros: Doces, Salgados, Massas, Carnes, Sopas, Bebidas, Lanches, Saladas
3. Clique na tabela **ocasioes**
4. Você deve ver 8 registros: Natal, Ano Novo, Páscoa, Festa Junina, Halloween, Carnaval, Aniversário, Churrasco

### Verificar RLS (Row Level Security):
1. Vá em **Authentication** > **Policies**
2. Você deve ver políticas criadas para cada tabela
3. Categorias e ocasiões: apenas SELECT (leitura) para autenticados
4. Demais tabelas: SELECT, INSERT, UPDATE, DELETE (com filtro por user_id)

## 3. Obter as Credenciais

1. Vá em **Project Settings** (ícone de engrenagem no menu lateral)
2. Clique em **API**
3. Na seção **Project URL**, copie a URL completa (ex: `https://xxxxx.supabase.co`)
4. Na seção **Project API keys**, copie a chave **anon** / **public** (NÃO a service_role)

## 4. Configurar o Projeto Local

Crie um arquivo `.env` na **raiz do projeto** (mesmo nível que `package.json`):

```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

⚠️ **IMPORTANTE**: Substitua pelos valores que você copiou no passo anterior!

## 5. (OPCIONAL) Desabilitar Confirmação de E-mail

Por padrão, o Supabase exige que usuários confirmem o e-mail antes de fazer login. Para desenvolvimento/testes, você pode desabilitar isso:

1. Vá em **Authentication** no menu lateral
2. Clique em **Providers**
3. Clique em **Email** na lista de providers
4. **Desmarque** a opção **"Confirm email"**
5. Clique em **Save**

✅ Agora você pode criar contas e usar imediatamente, sem precisar verificar e-mail!

## 6. Testar o Trigger de Equivalências

O trigger deve criar automaticamente equivalências padrão quando um usuário se cadastra. Para testar:

1. Crie uma conta no app (ou use o SQL Editor)
2. Vá em **Table Editor** > **equivalencias**
3. Você deve ver 10 registros criados automaticamente com o `user_id` do usuário recém-criado:
   - farinha de trigo: 120g
   - açúcar: 200g
   - açúcar de confeiteiro: 120g
   - manteiga: 227g
   - arroz cru: 185g
   - aveia em flocos: 90g
   - amido de milho: 128g
   - chocolate em pó: 100g
   - coco ralado: 80g
   - mel: 340g

## 7. Configurações de E-mail (Opcional para Produção)

Para recuperação de senha funcionar em produção, você precisa configurar SMTP:

1. Vá em **Project Settings** > **Authentication**
2. Role até **SMTP Settings**
3. Configure seu servidor SMTP (Gmail, SendGrid, etc.)

Para desenvolvimento, o Supabase usa um servidor SMTP de teste que funciona localmente.

## 🎉 Pronto!

Agora você pode rodar o projeto:

```bash
npm install
npm run dev
```

Acesse `http://localhost:5173` e teste:
1. ✅ Criar uma nova conta
2. ✅ Fazer login
3. ✅ Navegar pelas telas (os dados ainda são mock, CRUD vem na próxima fase)
4. ✅ Fazer logout
5. ✅ Recuperar senha (se SMTP estiver configurado)

## ⚠️ Troubleshooting

### "Missing Supabase environment variables"
- Verifique se o arquivo `.env` está na raiz do projeto
- Verifique se as variáveis começam com `VITE_` (obrigatório no Vite)
- Reinicie o servidor de desenvolvimento (`Ctrl+C` e `npm run dev`)

### "Invalid login credentials"
- Se você DESABILITOU a confirmação de e-mail: tente criar a conta novamente
- Se você NÃO desabilitou: verifique o e-mail de confirmação antes de fazer login

### "Row Level Security policy violation"
- Verifique se as policies foram criadas corretamente em **Authentication** > **Policies**
- Execute o `schema.sql` novamente (é seguro rodar múltiplas vezes)

### Tabelas não aparecem
- Verifique se não houve erro ao executar o `schema.sql`
- Confira no SQL Editor se há mensagens de erro em vermelho
- Tente executar novamente

## 📚 Próximos Passos

Fase 2 implementará o CRUD real de receitas, substituindo os dados mockados por queries ao Supabase.
