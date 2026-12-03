# Karma

Registo privado de karma entre Meln e Joel. React + TypeScript + Vite + Tailwind 4 + Framer Motion.
Dados e login no **Firebase (plano Spark, sem cartão)**; site publicado no **GitHub Pages**. Instalável como PWA.

## Como funciona

| Coleção | Quem escreve | Conteúdo |
|---|---|---|
| `events/{id}` | app (só criar) | kind, score (±1–10), category, description, author, createdAt (hora do servidor), dayKey |
| `days/{AAAA-MM-DD}` | app, na mesma escrita do evento | positive, negative, net, count, positiveCount, negativeCount |
| `members/{uid}` | só no Console | `name`: `"Meln"` ou `"Joel"` |
| `config/app` | só no Console | `subjectName`, `subjectShortName` |

- Cada registo grava o acontecimento **e** soma ao dia numa única escrita atómica. As regras (`firestore.rules`) confirmam que o dia mudou exatamente o valor do acontecimento, que a data é a de hoje em Lisboa pela hora do servidor, e que o autor é quem está logado.
- Nada pode ser editado nem apagado. Correções auditáveis chegam com a página Histórico.
- À meia-noite (Europe/Lisbon) a app passa para o dia novo, a zero. Os dias anteriores ficam em `days/*`.
- Não há emails nem o nome da pessoa de referência no código: o repositório pode ser público.

## Configuração (uma vez)

### 1. Firebase Console — https://console.firebase.google.com
1. **Criar projeto** (fica no plano Spark; não é preciso cartão). Google Analytics é opcional.
2. **Build → Firestore Database → Criar base de dados** → modo produção → localização `europe-west1`.
3. **Build → Authentication → Começar → Sign-in method → Google → Ativar** (escolher o email de suporte).
4. **Authentication → Settings → Authorized domains → Adicionar domínio**: `SEU-USUARIO.github.io`.
5. **Definições do projeto (⚙) → As suas apps → Web (`</>`)** → registar (sem Firebase Hosting). Guardar o objeto `firebaseConfig`.

### 2. Publicar as regras (no teu PC)
```bash
# em .firebaserc trocar "seu-projeto-id" pelo ID do projeto
npx firebase-tools login
npm run deploy:rules        # regras + índice do Firestore
```

### 3. GitHub
1. Criar o repositório (ex.: `karma`) e fazer push deste projeto para `main`.
2. **Settings → Pages → Source: GitHub Actions**.
3. **Settings → Secrets and variables → Actions → Variables → New repository variable**, uma por campo do `firebaseConfig`:
   `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`,
   `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.
4. **Actions → Deploy (GitHub Pages) → Run workflow** (ou qualquer push em `main`).
   O site fica em `https://SEU-USUARIO.github.io/karma/`.

### 4. Dar acesso aos dois
1. Cada um abre o site e entra com Google. Aparece **"Sem acesso"** com o UID (botão de copiar).
2. No Console → Firestore → **Iniciar coleção** `members` → ID do documento = UID → campo `name` (string) = `Meln` ou `Joel`.
3. Coleção `config` → documento `app` → campos `subjectName` (nome completo) e `subjectShortName` (nome curto).
4. Recarregar a página.

## Desenvolvimento
```bash
npm install
cp .env.example .env       # preencher com o firebaseConfig
npm run dev                 # http://localhost:5173 (localhost já é domínio autorizado)
npm test                    # datas de Lisboa e regras de pontuação
npm run build
```

## Estrutura
```
shared/              Datas (Europe/Lisbon) e regras de pontuação
src/app/             App, rotas, shell (sidebar / navegação inferior)
src/components/      Fundo ambiente, logótipo, UI reutilizável
src/data/            Acesso ao Firestore
src/domain/          Tipos, categorias, schemas, resumos
src/features/        auth, today, dashboard, placeholder
tests/               Testes (node --test)
.github/workflows/   Build e deploy no GitHub Pages
firestore.rules      Segurança e validação dos totais
```
