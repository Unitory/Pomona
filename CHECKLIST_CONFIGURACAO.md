# ✅ Checklist de Configuração - Fase 2

Siga este checklist para garantir que tudo está configurado corretamente.

## 1️⃣ Banco de Dados (Supabase)

### Schema SQL
- [ ] Executei o arquivo `supabase/schema.sql` no SQL Editor do Supabase
- [ ] Verifiquei que 6 tabelas foram criadas (categorias, ocasioes, receitas, ingredientes, passos, equivalencias)
- [ ] Confirmei que categorias tem 8 registros
- [ ] Confirmei que ocasiões tem 8 registros
- [ ] Verifiquei que as policies de RLS foram criadas (Authentication > Policies)
- [ ] Confirmei que a function `increment_access_count` existe

### Verificar Trigger de Equivalências
- [ ] Criei uma conta de teste no app
- [ ] Fui no Table Editor > equivalencias
- [ ] Confirmei que 10 registros foram criados automaticamente para o novo usuário

## 2️⃣ Storage (Fotos)

### Criar Bucket
- [ ] Criei um bucket chamado `receitas` em Storage
- [ ] Marquei como **público** (Public bucket = ✅)

### Policies de Storage
- [ ] Criei policy de **INSERT** (upload):
  ```sql
  (bucket_id = 'receitas'::text) AND (auth.uid()::text = (storage.foldername(name))[1])
  ```

- [ ] Criei policy de **DELETE**:
  ```sql
  (bucket_id = 'receitas'::text) AND (auth.uid()::text = (storage.foldername(name))[1])
  ```

- [ ] Criei policy de **SELECT** (visualização):
  ```sql
  bucket_id = 'receitas'::text
  ```
  Com roles: `authenticated` E `anon`

## 3️⃣ Autenticação (Opcional para Testes)

### Desabilitar Confirmação de E-mail
- [ ] Fui em Authentication > Providers > Email
- [ ] Desmarcuei **"Confirm email"**
- [ ] Salvei

Agora posso criar contas e usar imediatamente!

## 4️⃣ Variáveis de Ambiente (Local)

- [ ] Arquivo `.env` existe na raiz do projeto
- [ ] Contém `VITE_SUPABASE_URL` com a URL do projeto
- [ ] Contém `VITE_SUPABASE_ANON_KEY` com a chave anon
- [ ] Reiniciei o servidor de desenvolvimento após criar/editar o `.env`

## 5️⃣ Testar Funcionalidades

### Autenticação
- [ ] Consigo criar uma nova conta
- [ ] Consigo fazer login
- [ ] Consigo fazer logout
- [ ] A sessão persiste (refresh da página mantém logado)

### CRUD de Receitas
- [ ] Consigo criar uma receita (formulário manual)
- [ ] Consigo fazer upload de uma foto
- [ ] A receita aparece no Dashboard
- [ ] A receita aparece na Lista de Receitas
- [ ] Consigo abrir os detalhes da receita
- [ ] Consigo marcar/desmarcar como favorita
- [ ] Consigo deletar a receita (com confirmação)

### Filtros e Busca
- [ ] A busca por título funciona
- [ ] Os filtros de categoria funcionam
- [ ] Os filtros de ocasião funcionam
- [ ] O chip "Todos" e "Todas" reseta os filtros

### Modo Cozinhar
- [ ] Consigo entrar no Modo Cozinhar
- [ ] O timer funciona (se o passo tiver tempo)
- [ ] Consigo navegar entre os passos
- [ ] A barra de progresso atualiza

### Estados Vazios
- [ ] Quando não tenho receitas, vejo mensagem no Dashboard
- [ ] Quando não tenho receitas, vejo mensagem na Lista
- [ ] O botão "Adicionar Primeira Receita" funciona

## 6️⃣ Segurança (Verificar)

### Row Level Security
- [ ] Criei receitas com Usuário A
- [ ] Fiz logout e criei conta Usuário B
- [ ] Usuário B **NÃO** vê as receitas do Usuário A ✅

### Storage Security
- [ ] Tentei fazer upload de foto (deve funcionar)
- [ ] A URL da foto é pública (posso abrir no navegador)
- [ ] Tentei deletar uma receita com foto (foto é removida do storage)

## 7️⃣ Performance

### Queries Otimizadas
- [ ] As receitas carregam rapidamente (<2s)
- [ ] Os filtros aplicam instantaneamente (sem delay visível)
- [ ] A navegação entre telas é fluida

### Imagens
- [ ] As fotos carregam (mesmo sem cache)
- [ ] Há fallback para receitas sem foto (imagem placeholder)

## 🎯 Tudo Pronto!

Se todos os checkboxes acima estão marcados, sua Fase 2 está 100% configurada e funcional! 🎉

## ❓ Problemas Comuns

| Problema | Solução |
|----------|---------|
| Receitas não aparecem | Verifique RLS policies no Supabase |
| Upload falha | Configure Storage policies |
| Login não funciona | Verifique `.env` e reinicie servidor |
| Equivalências não criadas | Execute o schema.sql novamente |
| Fotos não carregam | Bucket deve ser **público** |

## 📚 Documentos de Ajuda

- [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md) - Setup inicial do banco
- [`SUPABASE_STORAGE_SETUP.md`](./SUPABASE_STORAGE_SETUP.md) - Setup do Storage
- [`FASE2_IMPLEMENTADO.md`](./FASE2_IMPLEMENTADO.md) - Detalhes técnicos da implementação
- [`README.md`](./README.md) - Visão geral do projeto

---

**Dúvidas? Consulte os arquivos de documentação acima!** 📖
