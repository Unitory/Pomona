# 📸 Configuração do Supabase Storage para Fotos

## Passo a Passo

### 1. Criar o Bucket de Armazenamento

1. No dashboard do Supabase, vá em **Storage** no menu lateral
2. Clique em **New bucket**
3. Preencha:
   - **Name**: `receitas`
   - **Public bucket**: ✅ MARQUE (para as fotos serem acessíveis publicamente)
4. Clique em **Create bucket**

### 2. Configurar Políticas de Acesso (RLS)

Por padrão, o bucket criado não tem permissões. Vamos configurar para que:
- Usuários autenticados possam fazer **upload** de fotos
- Usuários autenticados possam **deletar** apenas suas próprias fotos
- Qualquer pessoa pode **visualizar** as fotos (bucket público)

#### Adicionar política de UPLOAD:

1. Clique no bucket **receitas**
2. Vá na aba **Policies**
3. Clique em **New policy**
4. Selecione **Create a policy from scratch**
5. Preencha:
   - **Policy name**: `Usuários autenticados podem fazer upload`
   - **Allowed operation**: `INSERT`
   - **Target roles**: `authenticated`
   - **Policy definition (USING expression)**:
     ```sql
     (bucket_id = 'receitas'::text) AND (auth.uid()::text = (storage.foldername(name))[1])
     ```
   - **WITH CHECK expression**:
     ```sql
     (bucket_id = 'receitas'::text) AND (auth.uid()::text = (storage.foldername(name))[1])
     ```
6. Clique em **Review** e depois **Save policy**

#### Adicionar política de DELETE:

1. Clique em **New policy** novamente
2. Selecione **Create a policy from scratch**
3. Preencha:
   - **Policy name**: `Usuários deletam apenas suas fotos`
   - **Allowed operation**: `DELETE`
   - **Target roles**: `authenticated`
   - **Policy definition (USING expression)**:
     ```sql
     (bucket_id = 'receitas'::text) AND (auth.uid()::text = (storage.foldername(name))[1])
     ```
4. Clique em **Review** e depois **Save policy**

#### Adicionar política de SELECT (visualização):

1. Clique em **New policy** novamente
2. Selecione **Create a policy from scratch**
3. Preencha:
   - **Policy name**: `Todos podem visualizar fotos`
   - **Allowed operation**: `SELECT`
   - **Target roles**: `authenticated` E `anon` (marque ambos)
   - **Policy definition (USING expression)**:
     ```sql
     bucket_id = 'receitas'::text
     ```
4. Clique em **Review** e depois **Save policy**

### 3. Testar o Upload

Agora você pode testar criando uma nova receita com foto no app!

## Como Funciona

### Estrutura de Pastas

As fotos são organizadas assim:
```
receitas/
  ├── {user_id_1}/
  │   ├── 1234567890123.jpg
  │   └── 1234567890456.png
  └── {user_id_2}/
      └── 1234567890789.jpg
```

Cada usuário tem sua própria pasta (identificada pelo `user_id`), e as fotos têm timestamp como nome.

### Segurança

✅ **Usuários só podem fazer upload em suas próprias pastas**
✅ **Usuários só podem deletar suas próprias fotos**
✅ **As fotos são públicas** (podem ser visualizadas por qualquer um via URL)
✅ **URLs das fotos são persistidas no banco** (campo `foto_url` da tabela `receitas`)

## Configurações Opcionais

### Limitar Tamanho de Arquivo

1. No bucket **receitas**, clique em **Settings**
2. Em **File size limit**, defina o tamanho máximo (ex: 5MB)
3. Salve

### Limitar Tipos de Arquivo

1. No bucket **receitas**, clique em **Settings**
2. Em **Allowed MIME types**, adicione:
   - `image/jpeg`
   - `image/png`
   - `image/webp`
3. Salve

## Troubleshooting

### "new row violates row-level security policy"
- Verifique se as policies foram criadas corretamente
- Confirme que o usuário está autenticado
- Verifique se a estrutura do path está correta (`{user_id}/{filename}`)

### "storage/object-not-found"
- Verifique se o bucket foi marcado como **público**
- Confirme que a policy de SELECT existe e permite `anon` role

### URLs quebradas no app
- Verifique se `getPublicUrl` está sendo usado corretamente
- Confirme que o bucket é público
- Teste acessando a URL diretamente no navegador

## Pronto!

Agora você pode:
- ✅ Criar receitas com fotos
- ✅ Visualizar fotos das receitas
- ✅ Deletar receitas (e as fotos serão automaticamente removidas via hook)
