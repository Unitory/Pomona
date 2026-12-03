# Pomona — Documentação Técnica do Projeto

*Documento de estudo: o que foi construído, com quais tecnologias, e por quê.*

## 1. Visão geral

Pomona é um app de receitas em formato **PWA** (Progressive Web App) — ou seja, um site que se comporta como um aplicativo nativo: pode ser instalado na tela inicial do celular, funciona em tela cheia, tem ícone próprio e splash screen, e (parcialmente) funciona offline. Por trás, ele é uma aplicação **React** que conversa com um backend **Supabase**.

A escolha de fazer um PWA em vez de um app nativo (Swift/Kotlin) ou um framework como React Native foi estratégica: com uma única base de código em React + CSS, o app roda no navegador, pode ser "instalado" no Android e no iOS, e pode ser hospedado de graça em serviços como a Vercel — sem precisar publicar em lojas de aplicativo (App Store/Play Store) nem lidar com duas bases de código diferentes (uma pra cada plataforma).

## 2. Stack tecnológica

| Camada | Tecnologia | Por que essa escolha |
|---|---|---|
| Interface (frontend) | **React 19** + **Vite 8** | React é a biblioteca mais usada pra construir interfaces baseadas em componentes reutilizáveis. Vite é a ferramenta que empacota o código e serve ele durante o desenvolvimento — muito mais rápido que alternativas mais antigas (como Create React App), porque usa módulos nativos do navegador em vez de reconstruir tudo a cada mudança. |
| Estilo | **CSS puro** (sem framework) | Em vez de usar uma biblioteca como Tailwind ou Bootstrap, o projeto usa CSS "na mão", organizado por arquivo (um `.css` por tela/componente) e com **variáveis CSS** (`--pomona-terracota`, `--pomona-tinta` etc.) centralizadas em `index.css` — isso funciona como uma "paleta de cores" reutilizável em todo o app. É mais trabalhoso, mas ensina os fundamentos de CSS sem depender de abstrações prontas. |
| Ícones | **lucide-react** | Uma biblioteca de ícones SVG prontos, usados como componentes React (`<Heart />`, `<Clock />` etc.), evitando ter que desenhar ou baixar ícones manualmente. |
| Backend / Banco de dados | **Supabase** | Um "Firebase open source": dá banco de dados Postgres, autenticação de usuários, armazenamento de arquivos (fotos) e funções de servidor (Edge Functions), tudo hospedado e gerenciado, sem precisar montar um servidor do zero. Ideal pra projetos de estudo/solo porque tira a necessidade de escrever um backend Node/Express separado. |
| Autenticação | **Supabase Auth** | Sistema pronto de cadastro/login por e-mail e senha, confirmação de e-mail, recuperação de senha — tudo integrado ao banco (cada usuário vira uma linha em `auth.users`, e as receitas ficam vinculadas a esse `user_id`). |
| IA (transcrição de receita por foto) | **Google Gemini API** (`gemini-flash-latest`) | Modelo de IA multimodal (lê imagem + texto) usado pra transcrever fotos de receitas escritas à mão ou impressas em um JSON estruturado. Foi escolhido no lugar da Anthropic/OpenAI porque tem um **tier gratuito permanente** (as outras davam só um crédito único pra contas novas). |
| Banco de imagens (fotos de prato) | **Unsplash API** e **Pexels API** | APIs gratuitas de banco de imagens, usadas na função "Buscar Imagem", pra quem não tem foto própria do prato. |
| Hospedagem/Deploy | **Vercel** | Plataforma que builda e publica o site automaticamente a cada `git push`, com HTTPS, CDN global e integração direta com o GitHub. |
| Versionamento | **Git + GitHub** | Controle de versão do código-fonte; o GitHub também é o gatilho do deploy automático na Vercel (todo push na branch `main` dispara um novo deploy). |

## 3. Arquitetura do app (como o código se organiza)

```
src/
  pages/        → uma tela inteira do app (Dashboard, Login, RecipeDetail...)
  components/   → pedaços de UI reutilizáveis entre telas (BottomNav, ImagePicker...)
  hooks/        → lógica reutilizável de acesso a dados (useRecipes, useCategories...)
  styles/       → um arquivo .css por tela/componente
  lib/          → configuração de bibliotecas externas (cliente do Supabase)
  utils/        → funções auxiliares puras (conversão de unidades)
  assets/       → imagens estáticas (logo, símbolo)
```

**Padrão de navegação:** diferente da maioria dos apps React "de livro", o Pomona **não usa uma biblioteca de rotas** (como `react-router`). Em vez disso, o `App.jsx` guarda qual tela está ativa numa variável de estado (`currentScreen`) e troca o componente renderizado com uma função `navigate(tela, dados)`. Isso é mais simples de entender no início, mas tem uma limitação real: o navegador não sabe em que "página" você está (a URL não muda), então funcionalidades como "voltar" do navegador ou compartilhar um link direto pra uma tela específica não funcionam de graça — foi exatamente por isso que o **compartilhamento de receita por link** precisou de uma solução separada (ver seção 5.9), lendo a URL manualmente com `window.location.pathname` só pra aquele caso específico.

**Padrão de dados:** cada tela que precisa de dados do banco usa um **hook customizado** (ex: `useRecipes()`), que encapsula as chamadas ao Supabase (buscar, criar, editar, apagar) e o estado de carregamento/erro. Isso separa "como buscar os dados" de "como desenhar a tela", um princípio comum em React.

## 4. O backend: Supabase em detalhe

### 4.1 Banco de dados (Postgres)

As tabelas principais (definidas em `supabase/schema.sql`):

- `receitas`, `ingredientes`, `passos` — a receita em si, seus ingredientes e o modo de preparo, cada um em sua própria tabela relacionada por `receita_id` (chave estrangeira).
- `categorias`, `ocasioes` — listas fixas compartilhadas por todos os usuários (ex: "Doces", "Bebidas", "Natal").
- `equivalencias` (por usuário) e `equivalencias_catalogo` (global) — dados de conversão de medidas (quantos gramas cabem numa xícara de cada ingrediente). O catálogo global vem pronto pra todo mundo; a tabela por usuário guarda só as personalizações de cada pessoa.
- `ingredientes_catalogo` — lista de ~200 ingredientes comuns, usada só pra alimentar o autocomplete ao digitar um ingrediente novo.
- `compartilhamentos` — liga um "link de compartilhamento" (um UUID aleatório) a uma receita específica.

### 4.2 Row Level Security (RLS) — o conceito mais importante do projeto

Todo banco Supabase é acessado **diretamente pelo navegador** (o app React fala com o Postgres sem passar por um servidor intermediário seu). Isso só é seguro por causa do **RLS**: cada tabela tem regras ("policies") que dizem *quem* pode ler/escrever *quais linhas*.

Exemplo real do projeto — a política de leitura de receitas:

```sql
CREATE POLICY "Usuários veem apenas suas receitas"
  ON receitas FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);
```

Isso significa: mesmo que alguém tente ler a tabela `receitas` inteira pelo navegador (usando a chave pública do projeto, que fica exposta no código do frontend), o Postgres só devolve as linhas onde `user_id` é igual ao usuário logado. **A segurança não está escondida no frontend — está garantida no banco.** Esse é um padrão fundamental pra qualquer app que usa Supabase, Firebase, ou bancos "sem backend próprio".

### 4.3 Functions com `SECURITY DEFINER` — acesso público controlado

O compartilhamento de receita por link precisa que **qualquer pessoa** (mesmo sem login) consiga ver uma receita específica através do link — mas o RLS normal bloquearia esse acesso, porque a pessoa não é a dona da receita. A solução foi criar uma **function no Postgres** com `SECURITY DEFINER`, que roda com privilégios elevados e decide sozinha, no código SQL, exatamente o que pode ser devolvido:

```sql
CREATE OR REPLACE FUNCTION get_receita_compartilhada(p_token UUID)
RETURNS JSON SECURITY DEFINER AS $$
  -- só retorna dados se existir um "compartilhamento" com esse token exato
$$;
```

Isso evita duas armadilhas comuns: (1) desligar o RLS pra "resolver rápido" (o que exporia a tabela inteira), e (2) criar uma policy pública genérica demais (que também vazaria dados de outros usuários). A function é um "portão" estreito: só responde exatamente à pergunta "qual receita corresponde a este token?".

### 4.4 Storage (upload de fotos)

Fotos de receita e avatar de usuário são salvas no **Supabase Storage**, num bucket chamado `receitas`, com regras próprias (RLS também se aplica a arquivos): cada usuário só pode enviar/editar arquivos dentro da sua própria "pasta" (`{user_id}/...`), mas qualquer um pode *visualizar* (porque o bucket é público pra leitura — necessário pra exibir as imagens no app).

### 4.5 Edge Functions (backend sob demanda)

A transcrição de receita por foto não pode ser feita direto do navegador, por dois motivos: (1) a chave da API do Gemini não pode ficar exposta no código do frontend (qualquer um poderia roubar e usar sua cota), e (2) a Gemini bloqueia chamadas diretas do navegador por CORS. A solução foi uma **Edge Function** (`supabase/functions/transcribe-recipe`) — um pequeno servidor serverless (roda em Deno) que:

1. Recebe as fotos em base64 do app;
2. Usa a chave secreta do Gemini (guardada só no servidor, nunca no navegador) pra chamar a API;
3. Devolve pro app só a receita já transcrita em JSON.

## 5. Funcionalidades construídas (o quê e o porquê)

### 5.1 Autenticação (Login, Cadastro, Verificação de e-mail, Recuperação de senha)
Usa `supabase.auth.signUp`, `signInWithPassword`, `resetPasswordForEmail`. O cadastro pede nome (guardado em `user_metadata`), e-mail e senha; depois do cadastro, o Supabase manda um e-mail de confirmação antes de liberar o login — um fluxo padrão de segurança pra confirmar que o e-mail existe de verdade.

### 5.2 Cadastro de receita — manual
Formulário tradicional (nome, categoria, tempo, ingredientes, passos), com **autocomplete de ingredientes** puxando do catálogo global (200+ itens), pra acelerar a digitação e padronizar os nomes.

### 5.3 Cadastro de receita — por foto (IA)
Fluxo em 3 etapas: (1) tirar/escolher até 5 fotos → (2) a Edge Function manda pra Gemini e recebe a receita estruturada → (3) tela de revisão, onde a pessoa confere/edita tudo antes de salvar (a IA nunca salva nada sozinha — sempre passa por revisão humana, um cuidado importante quando se usa IA pra extrair dados). A foto usada pra transcrever é só "material de leitura" — a foto de capa da receita é escolhida à parte, por upload ou banco de imagens.

### 5.4 Conversor de medidas (Calculadora)
Converte entre medidas caseiras (xícara, colher) e unidades de peso/volume (grama, ml, litro), usando fatores de conversão por ingrediente. Ingredientes líquidos (água, leite, óleo) usam `ml`/`litro` como base; sólidos usam `grama`.

### 5.5 Modo Cozinhar
Uma tela dedicada, passo a passo, pensada pra ser usada com as mãos sujas enquanto cozinha: texto grande, navegação simples (Anterior/Próximo), **timer por passo** (quando a receita indica tempo), e um painel deslizante de ingredientes (pra conferir quantidade sem sair da tela do passo).

### 5.6 Notificações do timer
Usa a **Web Notifications API** (`Notification.requestPermission()` + `new Notification(...)`/`ServiceWorkerRegistration.showNotification()`) pra avisar quando o timer termina, mesmo com o app minimizado recentemente. É importante entender que isso é **"melhor esforço"**, não garantido: navegadores restringem o que roda em segundo plano pra economizar bateria, então se o app ficar fechado por muito tempo, a notificação pode não disparar. Uma solução 100% confiável exigiria um servidor agendando notificações via **Web Push** (com chaves VAPID) — ficou fora do escopo por ser uma infraestrutura bem maior.

### 5.7 Favoritos, categorias e busca
`favorita` é só um booleano na tabela `receitas`. As categorias filtram tanto na Dashboard quanto na lista de receitas. A busca é feita no próprio array já carregado (sem nova consulta ao banco a cada letra digitada).

### 5.8 Perfil (foto e nome editáveis)
A foto de perfil usa o mesmo mecanismo de Storage das fotos de receita; o nome é salvo em `user_metadata` (dados extras de um usuário do Supabase Auth, fora das tabelas normais).

### 5.9 Compartilhamento de receita por link
Ver seção 4.3. No frontend, o app lê a URL (`/r/<token>`) direto no `window.location`, sem depender de rotas — porque é o único lugar do app que precisa de uma URL "de verdade" (pra poder ser aberta por alguém que nunca usou o Pomona).

### 5.10 PWA (instalação, splash screen, ícone)
`manifest.json` define nome, ícones e cor de fundo do app quando instalado. Um **Service Worker** (`public/sw.js`) intercepta as requisições de rede pra permitir cache e funcionamento parcial offline. A splash screen (tela vermelha só com o símbolo, ao abrir o app) usa tanto uma versão estática no `index.html` (aparece antes mesmo do React carregar) quanto um componente React (`Splash.jsx`) pro tempo de checagem da sessão do usuário.

## 6. Bugs reais e o que eles ensinam

Vale a pena estudar estes três, porque são clássicos e aparecem em qualquer app parecido:

1. **Scroll travado no mobile**: containers com `flex: 1` + `overflow-y: auto` só rolam de verdade se também tiverem `min-height: 0`. Sem isso, o item flex nunca encolhe abaixo do tamanho do próprio conteúdo, e o "scroll" nunca ativa — ele simplesmente empurra tudo pra fora da tela. É um dos bugs de CSS mais comuns em layouts flexbox com altura fixa.
2. **Service Worker servindo versão antiga**: um service worker mal configurado (registrado em desenvolvimento, sem trocar o nome do cache a cada versão) pode fazer o navegador continuar mostrando uma versão desatualizada do site mesmo depois de um novo deploy — o "F5 não resolve" clássico de quem trabalha com PWA.
3. **Botão desabilitado na hora errada**: no Modo Cozinhar, a mesma condição (`step === último passo`) decidia o texto do botão ("Concluir") *e* se ele estava desabilitado — ou seja, o botão virava "Concluir" exatamente no momento em que ficava impossível de clicar. Um lembrete de sempre testar condições booleanas combinadas com cuidado.

## 7. Deploy e integração contínua

O fluxo é: **código local → `git push` → GitHub → Vercel detecta o push (via webhook) → builda com Vite → publica**. Um detalhe aprendido no processo: o botão "Redeploy" da Vercel reconstrói o **mesmo commit** que já estava no ar — ele não busca automaticamente o que há de novo no GitHub. Se um deploy não aparece atualizado, o primeiro lugar a checar é se o commit mais recente do GitHub bate com o que a Vercel está mostrando como último deploy.

## 8. Termos e conceitos pra revisar (glossário rápido)

- **RLS (Row Level Security)**: regras de acesso a dados aplicadas linha a linha, dentro do próprio banco.
- **SECURITY DEFINER**: function SQL que roda com mais privilégios do que quem a chamou — útil pra abrir uma "janela" controlada de acesso público.
- **Edge Function / Serverless**: código de servidor que roda sob demanda, sem um servidor "sempre ligado" pra manter.
- **PWA (Progressive Web App)**: site com características de app nativo (instalável, ícone, splash, funciona offline).
- **Service Worker**: um script que roda em segundo plano no navegador, intercepta requisições de rede e viabiliza cache/offline/notificações.
- **Hook customizado (React)**: uma função que empacota lógica reutilizável (geralmente `useAlgumaCoisa`), usada dentro de componentes.
- **CORS**: regra do navegador que bloqueia um site de chamar diretamente APIs de outros domínios sem permissão explícita — motivo pelo qual a chamada à IA passa por uma Edge Function.

## 9. Sugestões de próximos passos de estudo

- Aprender **TypeScript** e migrar aos poucos os componentes — ajuda a pegar erros de dados antes de rodar o app.
- Estudar **react-router** e comparar com o padrão de navegação por estado usado aqui — entender as vantagens de ter URLs reais por tela.
- Aprofundar em **testes automatizados** (Vitest + React Testing Library) — o projeto hoje não tem nenhum teste.
- Estudar **Web Push** de verdade (VAPID + backend) pra entender a diferença entre a notificação "melhor esforço" implementada aqui e uma solução de produção.
