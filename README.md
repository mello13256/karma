# Karma

Registo privado de karma entre Meln e Joel. React + TypeScript + Vite + Tailwind 4 + Framer Motion.
Dados e login no **Firebase (plano Spark, sem cartão)**; site publicado no **GitHub Pages**. Instalável como PWA.

## Como funciona

| Coleção | Quem escreve | Conteúdo |
|---|---|---|
| `events/{id}` | app (só criar) | kind, score (±1–10), category, description, author, createdAt (hora do servidor), dayKey |
| `days/{AAAA-MM-DD}` | app, na mesma escrita do evento | positive, negative, net, count, positiveCount, negativeCount |
| `invites/{email}` | só no Console | `name`: `"Meln"`, `"Joel"` (registam) ou `"Leonardo"` (só leitura) |
| `corrections/{id}` | app (só criar), junto com o evento e o dia | eventId, action (`rescore`/`void`), previousScore, newScore, reason, autor |
| `members/{uid}` | a própria conta, no 1.º login, a partir do convite | `name`, `email` |
| `config/app` | só no Console | `subjectName`, `subjectShortName` |

- Cada registo grava o acontecimento **e** soma ao dia numa única escrita atómica. As regras (`firestore.rules`) confirmam que o dia mudou exatamente o valor do acontecimento, que a data é a de hoje em Lisboa pela hora do servidor, e que o autor é quem está logado.
- Nada pode ser apagado. Uma correção (alterar pontuação ou anular) cria um documento em `corrections/` e ajusta, na mesma escrita, os campos derivados do acontecimento (`effectiveScore`, `voided`) e o dia original. O original nunca muda.
- À meia-noite (Europe/Lisbon) a app passa para o dia novo, a zero. Os dias anteriores ficam em `days/*`.
- Não há emails nem o nome da pessoa de referência no código (ficam no Firestore): o repositório pode ser público.

## Configuração (uma vez)

### 1. Firebase Console — https://console.firebase.google.com
1. **Criar projeto** (fica no plano Spark; não é preciso cartão). Google Analytics é opcional.
2. **Build → Firestore Database → Criar base de dados** → modo produção → localização `europe-west1`.
3. **Build → Authentication → Começar → Sign-in method → Google → Ativar** (escolher o email de suporte).
4. **Authentication → Settings → Authorized domains → Adicionar domínio**: `SEU-USUARIO.github.io`.
5. **Definições do projeto (⚙) → As suas apps → Web (`</>`)** → registar (sem Firebase Hosting) e pôr o `firebaseConfig` em `src/config/firebase.ts`.

### 2. Publicar as regras (no teu PC)
```bash
npx firebase-tools login
npm run deploy:rules        # regras + índice do Firestore
```

### 3. GitHub
1. Criar o repositório (ex.: `karma`) e fazer push deste projeto para `main`.
2. **Settings → Pages → Source: GitHub Actions**.
3. A configuração Web do Firebase está em `src/config/firebase.ts` (é pública por natureza; quem protege os dados são as regras).
4. **Actions → Deploy (GitHub Pages) → Run workflow** (ou qualquer push em `main`).
   O site fica em `https://SEU-USUARIO.github.io/karma/`.

### Vista do Leonardo (só leitura)
Quem entra com o nome `Leonardo` vê uma área própria: Resumo, Acertos, Críticas, Gráficos e Calendário. As regras impedem-no de registar ou corrigir. Meln e Joel abrem a mesma vista em `/leonardo` (atalho "Ver como Leonardo").

### 4. Dar acesso
1. No Console → Firestore → coleção `invites` → ID do documento = email Google em minúsculas → campo `name` (string) = `Meln` ou `Joel`.
2. Coleção `config` → documento `app` → campos `subjectName` (nome completo) e `subjectShortName` (nome curto).
3. A pessoa entra no site com essa conta Google: o convite vira `members/{uid}` automaticamente.

## Desenvolvimento
```bash
npm install
npm run dev                 # http://localhost:5173 (localhost já é domínio autorizado)
npm test                    # datas de Lisboa e regras de pontuação
npm run build
```

## Estrutura
```
shared/              Datas (Europe/Lisbon), regras de pontuação e cálculos estatísticos
src/app/             App, rotas, shell (sidebar / navegação inferior)
src/components/      Fundo ambiente, logótipo, UI reutilizável, gráficos (SVG próprio)
src/data/            Acesso ao Firestore
src/domain/          Tipos, categorias, schemas, resumos
src/features/        auth, today, days, dashboard, calendar, stats, history, negative, viewer
tests/               Testes (node --test)
.github/workflows/   Build e deploy no GitHub Pages
firestore.rules      Segurança e validação dos totais
```
