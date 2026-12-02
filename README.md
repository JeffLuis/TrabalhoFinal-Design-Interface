# Arquivo de Contenção — site da disciplina de Interação Web

Site de trabalhos com tema **Resident Evil**. Páginas:

| Página | Trabalho |
|---|---|
| `index.html` | Apresentação do site |
| `editor.html` | Editor de menus |
| `prova.html` | Prova on-line (web component `<my-test>`) |
| `personagens.html` | **CRUD** — consulta, busca, exclusão |
| `personagem-form.html` | **CRUD** — cadastro e edição |

Header, menu e rodapé vêm dos web components `<site-header>`, `<site-nav>` e `<site-footer>` (`js/site-components.js`).
Sem frameworks e sem bibliotecas: o CRUD fala com o Supabase só com `fetch` (API REST), sem o supabase-js.

## Organização do JavaScript (`js/`)

| Arquivo | Para que serve |
|---|---|
| `config.js` | URL e chave do Supabase (**você preenche**) |
| `api.js` | As 5 operações REST: listar, buscar, criar, atualizar, excluir |
| `opcoes.js` | Listas de jogos/funções/status e limites dos campos |
| `util.js` | `escapar()` (segurança) e mensagens na tela |
| `lista.js` | Página `personagens.html` |
| `formulario.js` | Página `personagem-form.html` |
| `site-components.js`, `my-test.js`, `quiz-data.js`, `editor.js` | Trabalhos anteriores |

Todos os scripts são módulos (`<script type="module">`).

---

## Passo a passo para publicar

### 1. Criar a tabela no Supabase
1. Entre em <https://supabase.com>, crie um projeto (New project) e aguarde terminar de iniciar.
2. Menu **SQL Editor → New query**.
3. Abra o arquivo `supabase/tabela.sql`, copie **tudo**, cole e clique em **Run**.
4. Em **Table Editor** deve aparecer a tabela `personagens` com 6 registros de exemplo.

### 2. Preencher `js/config.js`
No painel: **Project Settings → API** (ou *API Keys*).
- `SUPABASE_URL` ← *Project URL* (ex.: `https://abcdxyz.supabase.co`)
- `SUPABASE_KEY` ← chave **anon** (`eyJ...`) ou **publishable** (`sb_publishable_...`)

Nunca use a chave `service_role` / `secret`. A chave anon é pública por natureza; quem protege os dados são as políticas RLS criadas pelo SQL.

### 3. Testar no computador
Módulos JavaScript **não funcionam abrindo o HTML com duplo clique** (`file://`). Use um servidor local:
- VS Code → extensão **Live Server** → botão direito em `index.html` → *Open with Live Server*; ou
- no terminal, dentro da pasta: `python3 -m http.server 8000` e abra <http://localhost:8000>.

### 4. Colocar no GitHub e no GitHub Pages
1. Crie um repositório público em <https://github.com/new> (ex.: `trabalho-interacao-web`).
2. Envie **todo o conteúdo desta pasta** (o `index.html` precisa ficar na raiz do repositório):
   ```
   git init
   git add .
   git commit -m "Trabalho final: CRUD com Supabase"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/trabalho-interacao-web.git
   git push -u origin main
   ```
   (ou arraste os arquivos pela página do repositório: *Add file → Upload files*)
3. No repositório: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. Em 1–2 minutos o site abre em `https://SEU-USUARIO.github.io/trabalho-interacao-web/`.

### 5. Entregar no SIGAA (até 01/12/2026, 23:59)
Informe os dois endereços:
- repositório: `https://github.com/SEU-USUARIO/trabalho-interacao-web`
- site publicado: `https://SEU-USUARIO.github.io/trabalho-interacao-web/`

Antes de enviar, abra o site publicado, cadastre um personagem, edite e exclua, e confira o console (F12) sem erros.

---

## Se algo der errado

| O que aparece na página | Causa provável |
|---|---|
| "Falta configurar o Supabase…" | `js/config.js` ainda com os textos de exemplo |
| "O servidor recusou o acesso…" (401/403) | chave errada, ou o SQL (políticas RLS) não foi executado |
| "A tabela "personagens" não foi encontrada" (404) | falta rodar `supabase/tabela.sql` |
| "Não foi possível conectar…" | sem internet, ou `SUPABASE_URL` errada |
| Página em branco no computador | abriu com duplo clique; use o Live Server (passo 3) |
| Site no GitHub Pages sem estilo/menu | `index.html` não está na raiz do repositório |

## Validação
- HTML e CSS conferidos com o validador oficial do W3C (Nu Html Checker): 0 erros.
- Console do navegador sem erros em todas as páginas (testado no Chromium).
- Confira você mesmo em <https://validator.w3.org/> usando *Validate by URL* com o endereço do GitHub Pages.
  O menu, o cabeçalho e o rodapé são gerados por JavaScript, então o validador só avalia o HTML estático.
