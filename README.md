# Plataforma de Gestão de Projetos e Tarefas

**Unidade Curricular:** Laboratório de Desenvolvimento de Software<br>
**Ano letivo:** 2026/2027<br>
**Projeto:** Projeto Aplicado — Desenvolvimento colaborativo de uma aplicação integrada<br>
**Tecnologias principais:** Node.js, Express, React, PostgreSQL, Prisma ORM, REST/JSON, JWT, RabbitMQ e WebSockets<br>
**Elementos do grupo:** Diogo Costa, Rodrigo Nogueira e Ricardo Kanhoca

---

## 1. Enquadramento e objetivo

No trabalho colaborativo académico e profissional é frequente existir dispersão de informação sobre quem pertence a cada equipa, que projetos estão ativos, quem é responsável por cada tarefa, quais os prazos definidos e qual o estado atual do trabalho. Além disso, quando vários membros colaboram em simultâneo no mesmo projeto, a ausência de notificações imediatas obriga a recarregamentos manuais e dificulta a coordenação.

Este projeto resolve esse problema através de uma plataforma integrada de gestão de projetos, equipas e tarefas. A aplicação permite registar e autenticar utilizadores, organizar equipas de trabalho, criar projetos individuais ou partilhados por equipa, gerir tarefas com estado, prioridade, data limite e responsável, e receber atualizações em tempo real sempre que o estado das tarefas muda.

A solução segue uma arquitetura cliente-servidor:

- O **frontend Web** em React comunica exclusivamente com o backend através da API REST e de ligações WebSocket autenticadas.
- O **backend/API** em Node.js e Express centraliza as regras de negócio, a validação de dados, a autenticação/autorização e o acesso à base de dados PostgreSQL através do Prisma ORM.
- A **comunicação assíncrona** utiliza RabbitMQ para publicar e processar eventos de domínio (`task.created`, `task.updated`, `task.deleted`), encaminhados em tempo real por **WebSockets** aos utilizadores autorizados.
- O repositório inclui ainda um **programa cliente independente (CLI)** em Node.js, executado como processo autónomo, que consome a mesma API documentada.

### 1.1. Tipos de utilizador e permissões

A aplicação distingue dois papéis globais na plataforma e dois papéis ao nível de cada equipa:

| Papel | Âmbito | Principais operações permitidas |
|---|---|---|
| `USER` | Global (padrão) | Consultar e atualizar o próprio perfil; criar projetos e equipas; aceder e gerir projetos próprios ou associados às equipas de que faz parte; gerir tarefas nesses projetos. |
| `ADMIN` | Global | Consultar todos os utilizadores (`GET /users`), gerir perfis, visualizar e administrar todos os projetos, equipas e tarefas, e receber eventos globais no canal WebSocket. |
| `OWNER` | Equipa | Atualizar ou eliminar a equipa que criou, adicionar novos membros por email e remover membros (exceto o próprio proprietário). |
| `MEMBER` | Equipa | Consultar a equipa, aceder aos projetos associados à equipa e criar, atualizar ou concluir tarefas nesses projetos. |

Toda a autorização é aplicada no backend: o cliente nunca pode atribuir a si próprio o papel `ADMIN`, escolher o proprietário de um recurso ou aceder a dados de terceiros manipulando identificadores nos pedidos.

### 1.2. Funcionalidades principais

- Registo de utilizadores e início de sessão por email e password.
- Hash de passwords com `bcryptjs` e autenticação stateless por JWT (`HS256`).
- Proteção das operações de utilizadores, projetos, equipas e tarefas de acordo com o papel e a propriedade/pertença a equipa.
- Criação, consulta, edição e eliminação de projetos (individuais ou associados a uma equipa).
- Criação e eliminação de equipas, bem como adição e remoção de membros por email.
- Criação, consulta, atualização e eliminação de tarefas com descrição, estado (`TODO`, `IN_PROGRESS`, `DONE`), prioridade (`LOW`, `MEDIUM`, `HIGH`), data limite e responsável.
- Publicação assíncrona de eventos de tarefas em fila durável do RabbitMQ e consumo por worker dedicado.
- Notificação e atualização automática da interface em tempo real através de WebSockets autenticados.
- Cliente independente CLI em Node.js (modo interativo e modo automatizado `--demo`).

---

## 2. Tecnologias utilizadas

| Tecnologia | Finalidade | Versão de referência |
|---|---|---|
| Node.js | Execução do backend e do cliente independente | >= 22.12 no backend (24.x recomendado); >= 20 no cliente CLI |
| npm | Gestão de dependências e scripts | 11.x |
| Express | Framework HTTP e encaminhamento da API REST | 5.3.x |
| React / React DOM | Construção da interface Web | 19.3.x |
| React Router DOM | Navegação entre páginas no frontend | 7.18.x |
| Vite | Servidor de desenvolvimento e build do frontend | 8.4.x |
| PostgreSQL | Sistema de gestão de base de dados relacional | 16 (`postgres:16-alpine` no Docker Compose) |
| Prisma ORM / Client | Modelação de dados, migrações versionadas e queries | 6.19.3 |
| `jsonwebtoken` | Emissão e verificação de tokens JWT | 9.0.x |
| `bcryptjs` | Hash e verificação segura de passwords | 3.0.x |
| `express-rate-limit` | Limitação de tentativas falhadas de login | 8.7.x |
| RabbitMQ | Broker AMQP para comunicação assíncrona | 3.x (`rabbitmq:3-management-alpine`) |
| `amqplib` | Cliente AMQP para publicação e consumo de eventos | 0.10.x |
| `ws` | Servidor WebSocket para notificações em tempo real | 8.18.x |
| Docker Compose | Orquestração local de PostgreSQL e RabbitMQ | v2 |

---

## 3. Arquitetura e organização do projeto

A solução está dividida em quatro componentes integrados mais o cliente autónomo:

1. **Frontend React (`frontend/`):** páginas de login, registo, projetos, equipas e tarefas, componentes reutilizáveis e cliente HTTP/WebSocket.
2. **Backend/API Express (`backend/`):** endpoints REST, validação, autenticação/autorização JWT, regras de negócio e servidor WebSocket.
3. **Persistência PostgreSQL + Prisma (`backend/prisma/`):** esquema relacional e histórico de migrações versionadas.
4. **Comunicação assíncrona e tempo real (`eventBus.js`, `eventWorker.js`, `websocketHub.js`):** RabbitMQ recebe eventos de tarefas, o worker determina os destinatários autorizados e o WebSocket Hub notifica as sessões ativas.
5. **Cliente independente CLI (`client/`):** aplicação Node.js executada em processo autónomo que consome apenas a API HTTP documentada.

### 3.1. Estrutura do repositório

```text
project-manager/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── scripts/
│   │   ├── makeAdmin.js
│   │   └── migrateTestDb.js
│   ├── src/
│   │   ├── config/        (env.js, prisma.js)
│   │   ├── controllers/   (auth, user, project, team, task)
│   │   ├── middleware/    (auth.js)
│   │   ├── routes/        (auth, user, project, team, task)
│   │   ├── services/      (auth, user, project, team, task, eventBus, eventWorker, websocketHub)
│   │   ├── utils/         (validation.js)
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── validation.test.js
│   │   └── integration.test.js
│   ├── .env.example
│   ├── .env.test.example
│   ├── package.json
│   └── package-lock.json
├── client/
│   ├── apiClient.js
│   ├── index.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    (Field.jsx, Message.jsx, ProjectItem.jsx)
│   │   ├── pages/         (LoginPage, RegisterPage, ProjectsPage, TeamsPage, ProjectTasksPage)
│   │   ├── api.js
│   │   ├── realtime.js
│   │   ├── session.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── style.css
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── package-lock.json
├── infra/
│   └── postgres/
│       └── init-test-db.sql
├── compose.yaml
├── .gitignore
└── README.md
```

### 3.2. Responsabilidades do backend

| Componente | Responsabilidade |
|---|---|
| `src/server.js` | Cria o servidor HTTP, associa o WebSocket Hub, inicia o Event Bus/RabbitMQ e gere o encerramento controlado (`SIGINT`/`SIGTERM`). |
| `src/app.js` | Configura o Express, CORS, parser JSON, rotas e middleware centralizado de erros (`404`, `4xx` e `500`). |
| `src/config/env.js` | Carrega e valida variáveis de ambiente obrigatórias (`DATABASE_URL` e `JWT_SECRET` com mínimo de 32 caracteres). |
| `src/config/prisma.js` | Instancia e exporta o `PrismaClient`. |
| `src/middleware/auth.js` | Valida o JWT (`requireAuth`) e verifica permissões (`requireAdmin` e `requireSelfOrAdmin`). |
| `src/routes/` | Regista os endpoints HTTP e aplica os middlewares de autenticação, autorização e *rate limiting*. |
| `src/controllers/` | Valida parâmetros/corpo dos pedidos, invoca os *services* e formata as respostas HTTP. |
| `src/services/` | Implementa as regras de negócio, filtros de autorização sobre os dados e queries Prisma. |
| `src/services/eventBus.js` | Mantém a ligação AMQP ao RabbitMQ, publica eventos persistentes e consome a fila durável com `ack`/`nack`. |
| `src/services/eventWorker.js` | Processa cada evento consumido, calcula os membros autorizados do projeto/equipa e aciona o WebSocket Hub. |
| `src/services/websocketHub.js` | Autentica o *upgrade* WebSocket e envia notificações apenas aos utilizadores destinatários (e `ADMIN`). |
| `src/utils/validation.js` | Funções puras de validação de identificadores, texto, email, password, enums e datas. |
| `scripts/makeAdmin.js` | Script administrativo local para promover um utilizador registado ao papel `ADMIN`. |
| `scripts/migrateTestDb.js` | Aplica as migrações Prisma exclusivamente na base de dados isolada de testes. |

### 3.3. Percurso de um pedido REST

1. O cliente (interface React ou CLI) envia um pedido HTTP para a API.
2. O Express encaminha o pedido para a rota correspondente.
3. Nas rotas protegidas, `requireAuth` valida a assinatura e validade do JWT e carrega o utilizador atual em `req.user` (lendo o `role` diretamente da base de dados).
4. O *controller* valida identificadores e campos recebidos com `src/utils/validation.js`.
5. O *service* verifica as regras de acesso/negócio e executa a operação em PostgreSQL através do Prisma ORM.
6. O *controller* devolve a resposta JSON com o código HTTP adequado (`200`, `201`, `400`, `401`, `403`, `404`, `409`).
7. Nas criações, atualizações ou eliminações de tarefas, o *controller* solicita também a publicação assíncrona do respetivo evento de domínio.

### 3.4. Percurso de um evento assíncrono e atualização em tempo real

1. A alteração da tarefa é validada e persistida no PostgreSQL.
2. O `eventBus.js` publica uma mensagem persistente (`task.created`, `task.updated` ou `task.deleted`) na fila durável `project-manager.events` do RabbitMQ.
3. O consumidor AMQP entrega a mensagem ao `eventWorker.js` e confirma o processamento (`ack`).
4. O `eventWorker.js` consulta os destinatários autorizados (proprietário e membros da equipa associada, ou proprietário e responsável num projeto individual) e entrega a notificação ao `websocketHub.js`.
5. O `websocketHub.js` envia o JSON do evento às ligações WebSocket ativas desses utilizadores (bem como a administradores ligados).
6. O frontend (`ProjectTasksPage.jsx`) recebe o evento e recarrega automaticamente a lista de tarefas sem intervenção manual.

Se o RabbitMQ estiver temporariamente indisponível, as operações REST continuam a funcionar normalmente e o `eventBus.js` agenda reconexão automática a cada 5 segundos.

---

## 4. Modelo de dados e persistência

O esquema Prisma (`backend/prisma/schema.prisma`) define cinco modelos relacionais e quatro enums.

### 4.1. Entidades principais

#### `User`
| Campo | Tipo | Restrições / Descrição |
|---|---|---|
| `id` | `Int` | Chave primária autoincrementada. |
| `name` | `String` | Nome do utilizador (obrigatório, até 100 caracteres). |
| `email` | `String` | Único; normalizado em minúsculas, usado no login e associação a equipas. |
| `username` | `String` | Único (obrigatório, até 50 caracteres). |
| `passwordHash` | `String` | Hash `bcrypt` (custo 12); nunca incluído nas respostas da API. |
| `role` | `Role` | `USER` (por omissão) ou `ADMIN`. |

#### `Project`
| Campo | Tipo | Restrições / Descrição |
|---|---|---|
| `id` | `Int` | Chave primária autoincrementada. |
| `name` | `String` | Nome do projeto (obrigatório, até 100 caracteres). |
| `createdAt` | `DateTime` | Data/hora de criação (`now()`). |
| `ownerId` | `Int` | Chave estrangeira para `User` (`onDelete: Cascade`). |
| `teamId` | `Int?` | Chave estrangeira opcional para `Team` (`onDelete: SetNull`). |

#### `Team`
| Campo | Tipo | Restrições / Descrição |
|---|---|---|
| `id` | `Int` | Chave primária autoincrementada. |
| `name` | `String` | Nome da equipa (obrigatório, até 100 caracteres). |
| `description` | `String?` | Descrição opcional (até 500 caracteres). |
| `createdAt` | `DateTime` | Data/hora de criação (`now()`). |
| `ownerId` | `Int` | Chave estrangeira para `User` (`onDelete: Cascade`). |

#### `TeamMember`
| Campo | Tipo | Restrições / Descrição |
|---|---|---|
| `teamId` | `Int` | Parte da chave primária composta; FK para `Team` (`onDelete: Cascade`). |
| `userId` | `Int` | Parte da chave primária composta; FK para `User` (`onDelete: Cascade`). |
| `role` | `TeamMemberRole` | `OWNER` (criador da equipa) ou `MEMBER`. |
| `joinedAt` | `DateTime` | Data/hora de entrada na equipa. |

#### `Task`
| Campo | Tipo | Restrições / Descrição |
|---|---|---|
| `id` | `Int` | Chave primária autoincrementada. |
| `title` | `String` | Título obrigatório (até 150 caracteres). |
| `description` | `String?` | Descrição opcional (até 2000 caracteres). |
| `status` | `TaskStatus` | `TODO` (omissão), `IN_PROGRESS` ou `DONE`. |
| `priority` | `TaskPriority` | `LOW`, `MEDIUM` (omissão) ou `HIGH`. |
| `dueDate` | `DateTime?` | Data limite opcional. |
| `createdAt` / `updatedAt` | `DateTime` | Datas de criação e última alteração. |
| `projectId` | `Int` | FK para `Project` (`onDelete: Cascade`). |
| `assigneeId` | `Int?` | FK opcional para `User` responsável (`onDelete: SetNull`). |
| `createdById` | `Int` | FK para `User` criador da tarefa (`onDelete: Cascade`). |

### 4.2. Relações e integridade referencial

- `User 1:N Project` (proprietário do projeto) e `User 1:N Team` (proprietário da equipa).
- `User N:M Team` através da tabela associativa `TeamMember` (chave composta `@@id([teamId, userId])` impede membros duplicados).
- `Team 1:N Project` opcional: se uma equipa for eliminada, os projetos associados permanecem com `teamId = null`.
- `Project 1:N Task`: eliminar um projeto remove em cascata as respetivas tarefas.
- `User 1:N Task` em dois papéis distintos (`TaskAssignee` e `TaskCreator`).

### 4.3. Migrações

O diretório `backend/prisma/migrations/` contém quatro migrações versionadas (`init`, `projects`, `teams_tasks` e autenticação/papéis) aplicadas com `npx prisma migrate deploy`, garantindo que o esquema é reproduzível em qualquer instalação limpa.

---

## 5. Instalação e execução local

### 5.1. Pré-requisitos

- **Node.js** 22.12 ou superior e **npm** (em Windows PowerShell com `ExecutionPolicy` restrita, substituir `npm` / `npx` por `npm.cmd` / `npx.cmd`).
- **Docker Desktop** com Docker Compose (ou instâncias locais equivalentes de PostgreSQL 16+ e RabbitMQ 3+).
- **Git**.

### 5.2. Iniciar PostgreSQL e RabbitMQ com Docker Compose

Na raiz do repositório:

```bash
docker compose up -d
docker compose ps
```

Serviços disponibilizados pelo `compose.yaml`:

| Serviço | Imagem | Porta(s) | Credenciais locais de desenvolvimento |
|---|---|---:|---|
| PostgreSQL | `postgres:16-alpine` | `5432` | BD: `project_manager` (e `project_manager_test`) · User: `project_manager` · Pass: `project_manager_dev` |
| RabbitMQ + Management | `rabbitmq:3-management-alpine` | `5672`, `15672` | User: `project_manager` · Pass: `project_manager_dev` (Painel Web em `http://localhost:15672`) |

*(Estas credenciais destinam-se exclusivamente ao ambiente local de desenvolvimento/demonstração.)*

### 5.3. Configurar e iniciar o backend

Num terminal na pasta `backend`:

```bash
cd backend
npm install
```

Criar o ficheiro `.env` a partir de `.env.example` (macOS/Linux: `cp .env.example .env`; PowerShell: `Copy-Item .env.example .env`). O ficheiro `.env.example` já traz os URLs alinhados com o `compose.yaml` e uma chave local de desenvolvimento para `JWT_SECRET` (que pode ser substituída por uma chave aleatória gerada com `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`):

```env
DATABASE_URL="postgresql://project_manager:project_manager_dev@localhost:5432/project_manager?schema=public"
JWT_SECRET="chave-local-desenvolvimento-project-manager-2026-27"
CORS_ORIGIN="http://localhost:5173"
PORT=3000
AMQP_URL="amqp://project_manager:project_manager_dev@localhost:5672"
```

Aplicar as migrações, gerar o cliente Prisma e iniciar o servidor:

```bash
npx prisma migrate deploy
npx prisma generate
npm start
```

Endpoints ativos:
- API REST: `http://localhost:3000`
- Health check: `http://localhost:3000/health`
- WebSocket: `ws://localhost:3000/ws`

### 5.4. Configurar e iniciar o frontend

Noutro terminal, na pasta `frontend`:

```bash
cd frontend
npm install
npm run dev
```

*(Opcionalmente, copiar `.env.example` para `.env` caso a API ou o WebSocket corram noutro endereço que não `http://localhost:3000` / `ws://localhost:3000/ws`.)*

A interface Web fica disponível em `http://localhost:5173`.

### 5.5. Promover um utilizador a `ADMIN` (opcional)

Por segurança, o registo público cria sempre contas com o papel `USER`. Para promover uma conta existente a `ADMIN`, executar na pasta `backend`:

```bash
npm run make-admin -- email@exemplo.pt
```

Também é possível inspecionar os dados com `npx prisma studio` (`http://localhost:5555`).

### 5.6. Executar o programa cliente independente (CLI)

Num terminal separado (sem depender do frontend estar aberto):

```bash
cd client
node index.js
```

O programa solicita email e password, autentica-se na API (`POST /auth/login`) e disponibiliza um menu interativo para consultar projetos, equipas e tarefas, criar novas tarefas e marcar tarefas como concluídas (`DONE`). Para apontar para outro servidor, definir a variável de ambiente `API_BASE_URL`.

Modo de demonstração não interativo (útil para validação rápida num projeto existente):

```powershell
$env:API_BASE_URL = "http://localhost:3000"
$env:CLIENT_EMAIL = "utilizador@exemplo.pt"
$env:CLIENT_PASSWORD = "password123"
$env:CLIENT_PROJECT_ID = "1"
node index.js --demo
```

---

## 6. API REST disponibilizada a clientes externos

- **Base URL local:** `http://localhost:3000`
- **Formato de pedidos e respostas:** `application/json`
- **Cabeçalho de autenticação nas rotas protegidas:** `Authorization: Bearer <token>`

### 6.1. Autenticação e utilizadores

| Método | Endpoint | Operação | Acesso |
|---|---|---|---|
| `POST` | `/users` | Registar novo utilizador | Público |
| `POST` | `/auth/login` | Autenticar e obter token JWT | Público (limite de 10 falhas / 15 min por IP) |
| `GET` | `/users` | Listar todos os utilizadores | Apenas `ADMIN` |
| `GET` | `/users/:id` | Consultar perfil de um utilizador | Próprio utilizador ou `ADMIN` |
| `PUT` | `/users/:id` | Atualizar `name`, `email` e/ou `username` | Próprio utilizador ou `ADMIN` |
| `DELETE` | `/users/:id` | Eliminar conta de utilizador | Próprio utilizador ou `ADMIN` |

**Exemplo — Registar utilizador (`POST /users`):**

```http
POST /users
Content-Type: application/json

{
  "name": "Ana Silva",
  "username": "anasilva",
  "email": "ana@exemplo.pt",
  "password": "password123"
}
```

Resposta `201 Created` (sem `passwordHash`):

```json
{
  "id": 1,
  "name": "Ana Silva",
  "email": "ana@exemplo.pt",
  "username": "anasilva",
  "role": "USER"
}
```

**Exemplo — Iniciar sessão e obter credenciais (`POST /auth/login`):**

```http
POST /auth/login
Content-Type: application/json

{
  "email": "ana@exemplo.pt",
  "password": "password123"
}
```

Resposta `200 OK`:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "Ana Silva",
    "email": "ana@exemplo.pt",
    "username": "anasilva",
    "role": "USER"
  }
}
```

### 6.2. Projetos

Todas as operações exigem `Authorization: Bearer <token>`.

| Método | Endpoint | Operação | Acesso |
|---|---|---|---|
| `GET` | `/projects` | Listar projetos acessíveis ao utilizador | Proprietário, membro da equipa associada ou `ADMIN` |
| `GET` | `/projects/:id` | Consultar detalhe de um projeto | Proprietário, membro da equipa associada ou `ADMIN` |
| `POST` | `/projects` | Criar projeto (individual ou com `teamId`) | Utilizador autenticado |
| `PUT` | `/projects/:id` | Atualizar nome do projeto | Proprietário, membro da equipa associada ou `ADMIN` |
| `DELETE` | `/projects/:id` | Eliminar projeto e respetivas tarefas | Proprietário, membro da equipa associada ou `ADMIN` |

Exemplo (`POST /projects`):

```json
{
  "name": "Portal de Eventos Académicos",
  "teamId": 1
}
```

### 6.3. Equipas e membros

Todas as operações exigem `Authorization: Bearer <token>`.

| Método | Endpoint | Operação | Acesso |
|---|---|---|---|
| `GET` | `/teams` | Listar equipas onde o utilizador participa | Proprietário, membro ou `ADMIN` |
| `GET` | `/teams/:id` | Consultar equipa e respetivos membros | Proprietário, membro ou `ADMIN` |
| `POST` | `/teams` | Criar equipa (criador fica como `OWNER`) | Utilizador autenticado |
| `PUT` | `/teams/:id` | Atualizar nome e descrição | Proprietário (`OWNER`) ou `ADMIN` |
| `DELETE` | `/teams/:id` | Eliminar equipa (`teamId` dos projetos passa a `null`) | Proprietário (`OWNER`) ou `ADMIN` |
| `POST` | `/teams/:id/members` | Associar utilizador registado por `email` | Proprietário (`OWNER`) ou `ADMIN` |
| `DELETE` | `/teams/:id/members/:userId` | Remover membro (exceto o proprietário) | Proprietário (`OWNER`) ou `ADMIN` |

Exemplo (`POST /teams/1/members`):

```json
{
  "email": "colega@exemplo.pt"
}
```

### 6.4. Tarefas

Recursos subordinados a um projeto (`/projects/:projectId/tasks`). Exigem autenticação e acesso ao projeto.

| Método | Endpoint | Operação |
|---|---|---|
| `GET` | `/projects/:projectId/tasks` | Listar tarefas do projeto (ordenadas por `dueDate` e `id`) |
| `GET` | `/projects/:projectId/tasks/:taskId` | Consultar detalhe de uma tarefa |
| `POST` | `/projects/:projectId/tasks` | Criar tarefa |
| `PUT` | `/projects/:projectId/tasks/:taskId` | Atualizar campos da tarefa (atualização parcial suportada) |
| `DELETE` | `/projects/:projectId/tasks/:taskId` | Eliminar tarefa |

Exemplo (`POST /projects/1/tasks`):

```json
{
  "title": "Implementar testes de integração",
  "description": "Cobrir fluxos de autenticação, autorização e cliente CLI.",
  "status": "IN_PROGRESS",
  "priority": "HIGH",
  "dueDate": "2027-01-15T17:00:00.000Z",
  "assigneeId": 2
}
```

*(Regra de negócio: num projeto com equipa, `assigneeId` tem de pertencer à equipa; num projeto sem equipa, apenas pode ser atribuído ao proprietário do projeto, salvo intervenção de `ADMIN`.)*

### 6.5. Health check e códigos HTTP

- `GET /health` → `200 OK` com `{ "status": "ok" }` (público).

| Código | Significado |
|---|---|
| `200` | Operação concluída com sucesso |
| `201` | Recurso criado com sucesso |
| `400` | Dados, parâmetros, identificadores ou regras de negócio inválidos |
| `401` | Token em falta, inválido/expirado ou credenciais incorretas |
| `403` | Utilizador autenticado mas sem permissão para o recurso/operação |
| `404` | Rota ou recurso inexistente (ou projeto/equipa fora do âmbito do utilizador) |
| `409` | Conflito de unicidade (email/username já registado ou membro já na equipa) |
| `429` | Limite de tentativas de login excedido |
| `500` | Erro interno do servidor (detalhes internos nunca são expostos ao cliente) |

Todas as respostas de erro seguem o contrato `{ "error": "Mensagem descritiva." }`.

---

## 7. Comunicação alternativa e assíncrona

### 7.1. WebSockets autenticados (`ws://localhost:3000/ws`)

Para evitar expor tokens JWT em URLs/logs (`query string`), o cliente autentica-se negociando o subprotocolo `project-manager` juntamente com o JWT:

```js
const socket = new WebSocket("ws://localhost:3000/ws", ["project-manager", token]);
```

Após validar o token durante o *HTTP Upgrade*, o servidor envia uma confirmação imediata:

```json
{
  "type": "connection.ready",
  "userId": 2
}
```

Sempre que uma tarefa é criada, editada ou eliminada num projeto a que o utilizador tem acesso, o servidor envia um evento em tempo real (`task.created`, `task.updated` ou `task.deleted`):

```json
{
  "type": "task.updated",
  "projectId": 1,
  "teamId": 1,
  "taskId": 5,
  "actorId": 1,
  "task": {
    "id": 5,
    "title": "Implementar testes de integração",
    "status": "DONE",
    "priority": "HIGH"
  },
  "emittedAt": "2026-12-30T20:30:00.000Z"
}
```

### 7.2. RabbitMQ e processamento assíncrono

O backend comunica com o RabbitMQ via protocolo AMQP (`amqplib`), utilizando a fila durável `project-manager.events`:

- **Produtor (`eventBus.js`):** utiliza um *ConfirmChannel* com mensagens persistentes (`persistent: true`).
- **Consumidor (`eventBus.js` + `eventWorker.js`):** consome com `prefetch(10)`, processa destinatários na base de dados, aciona o `websocketHub.js` e confirma com `ack` (mensagens malformadas recebem `nack` sem *requeue* infinito).

---

## 8. Segurança, validação e regras de negócio

### 8.1. Regras de validação no servidor

- **Identificadores:** inteiros decimais positivos (`1` a `2147483647`), rejeitando notação científica, zero ou negativos.
- **Utilizador:** `name` obrigatório (≤ 100 car.), `username` obrigatório e único (≤ 50 car.), `email` válido e único (≤ 254 car.), `password` entre 8 caracteres e 72 bytes (limite efetivo do `bcrypt`).
- **Projeto e Equipa:** `name` obrigatório (≤ 100 car.); `description` de equipa opcional (≤ 500 car.).
- **Tarefa:** `title` obrigatório (≤ 150 car.), `description` opcional (≤ 2000 car.), `status` e `priority` restritos aos enums, `dueDate` validada como data válida e `assigneeId` validado contra os membros do projeto/equipa.

### 8.2. Medidas de segurança aplicadas

| Risco / Vulnerabilidade | Medida implementada |
|---|---|
| Exposição de passwords | Hash `bcryptjs` com custo 12; `USER_FIELDS` exclui `passwordHash` em todas as queries de saída. |
| Enumeração de contas no login | Resposta uniforme `401 Credenciais inválidas.` para email inexistente ou password incorreta. |
| Ataques de força bruta ao login | `express-rate-limit` bloqueia após 10 tentativas falhadas por IP em 15 minutos (`429`). |
| Escalada de privilégios / *Mass Assignment* | `cleanUserData` ignora `role` ou `id` enviados pelo cliente; `ownerId` vem sempre do token autenticado e o `role` atual é confirmado na BD em cada pedido. |
| Acesso indevido a outros utilizadores ou projetos | `requireAdmin` em `GET /users`, `requireSelfOrAdmin` em `/users/:id` e filtros `projectAccessWhere` / `teamAccessWhere` em todos os *services*. |
| Segredos e detalhes internos | `.env` e `.env.test` ignorados no Git; `JWT_SECRET` exige ≥ 32 caracteres no arranque; erros `500` devolvem mensagem genérica. |
| Escuta não autorizada no WebSocket | Validação do JWT no *handshake* HTTP Upgrade e filtragem de destinatários por projeto/equipa. |

---

## 9. Programa cliente independente

Localizado em `client/`, é uma aplicação CLI Node.js autónoma sem dependências externas (usa `fetch` e `node:readline/promises` nativos do Node.js):

- Autentica-se via `POST /auth/login` e mantém o JWT apenas em memória durante a sessão.
- Executa operações reais de **consulta** (`GET /projects`, `GET /teams`, `GET /projects/:id/tasks`) e de **alteração** (`POST /projects/:id/tasks` e `PUT /projects/:id/tasks/:taskId` para concluir tarefas).
- Trata erros de validação/autorização (`401`, `403`, `404`, `400`) e situações de indisponibilidade do servidor com mensagens claras no terminal.

---

## 10. Testes e qualidade

O projeto utiliza o *test runner* nativo do Node.js (`node:test`) na pasta `backend/tests/`.

### 10.1. Testes unitários

Validam isoladamente todas as regras de `src/utils/validation.js` (IDs, textos obrigatórios e opcionais, emails, limites de bytes em passwords, enums e datas):

```bash
cd backend
npm run test:unit
```

### 10.2. Preparação e execução dos testes de integração

Os testes de integração utilizam obrigatoriamente uma base de dados isolada cujo nome contenha `test` (o script recusa qualquer URL sem `test` no nome para proteger a base principal `project_manager`).

1. Com o PostgreSQL ativo (o `compose.yaml` cria `project_manager_test` automaticamente na primeira inicialização), criar `backend/.env.test` a partir do exemplo (`cp .env.test.example .env.test` ou `Copy-Item .env.test.example .env.test`).
2. Aplicar as migrações na base de dados de teste e executar toda a suite:

```bash
cd backend
npm run db:migrate:test
npm test
```

### 10.3. Cenários cobertos e resultados verificados

A suite completa (`npm test`) executa **6 testes (5 unitários + 1 fluxo integrado ponta a ponta)** com resultado **`pass 6, fail 0`**:

- Bloqueio de acesso anónimo a rotas protegidas (`/teams` e `/users` devolvem `401`).
- Registo e login de três perfis distintos (proprietário, membro de equipa e utilizador externo).
- Controlo de autorização em `/users`: consulta do próprio perfil (`200`), bloqueio de listagem global por não-admin (`403`) e bloqueio de leitura/eliminação de outro utilizador (`403`).
- Criação de equipa, adição de membro, rejeição de membro duplicado (`409`), criação de projeto de equipa e criação/validação de tarefas (`201` e `400`).
- Acesso permitido ao membro da equipa (`200`) e isolamento face ao utilizador externo (`404`).
- Execução real do **cliente independente CLI** em subprocesso separado (`node client/index.js --demo`), validando login, listagem, criação e conclusão (`DONE`) de tarefa via HTTP.
- Quando `TEST_AMQP_URL` está ativo, validação ponta a ponta da publicação no RabbitMQ, processamento pelo worker e entrega da notificação ao cliente WebSocket autenticado.

---

## 11. Dados de demonstração

Para preparar rapidamente dados num ambiente limpo (ou reproduzir o cenário de demonstração):

1. Iniciar `docker compose up -d`, o backend (`localhost:3000`) e o frontend (`localhost:5173`).
2. Registar dois utilizadores em `/register` (por exemplo, `diogo@exemplo.pt` e `rodrigo@exemplo.pt`).
3. Com o primeiro utilizador, aceder a **Equipas**, criar a equipa `Equipa de Desenvolvimento` e adicionar o segundo utilizador pelo respetivo email.
4. Em **Projetos**, criar um projeto associado a essa equipa (por exemplo, `Portal de Eventos Académicos`).
5. Abrir **Tarefas** nesse projeto em duas janelas/sessões autenticadas (uma com cada membro da equipa), criar tarefas e alterar o respetivo estado para observar a atualização automática via RabbitMQ + WebSocket.
6. Numa consola separada, executar `cd client && node index.js`, iniciar sessão com um dos membros, listar as tarefas do projeto e criar/concluir uma nova tarefa a partir do CLI.

---

## 12. Utilização de ferramentas de Inteligência Artificial

Em conformidade com a secção 7 do enunciado, declara-se que durante o desenvolvimento deste projeto foram utilizadas ferramentas de IA generativa — nomeadamente **Claude**, **ChatGPT** e **Gemini (Antigravity)** — com finalidade de apoio técnico e documental.

Os contributos relevantes centraram-se em:

- Esclarecimento de conceitos abordados na unidade curricular (arquitetura em camadas com Express, modelação relacional e migrações no Prisma ORM, autenticação JWT, mensageria com RabbitMQ e WebSockets);
- Apoio à implementação e integração de componentes de persistência, autenticação/autorização, comunicação assíncrona/tempo real, páginas do frontend React, cliente independente CLI e testes automatizados;
- Apoio na análise e depuração de erros, revisão de legibilidade do código e verificação dos controlos de segurança nas rotas da API;
- Apoio na estruturação, redação e revisão técnica deste `README.md`.

O grupo assume a responsabilidade integral por todo o código, decisões arquiteturais, testes e documentação entregues, tendo todos os elementos revisto e validado o funcionamento completo da solução.

---

## 13. Elementos do grupo e distribuição do trabalho

O projeto foi desenvolvido colaborativamente num repositório Git partilhado pelos três elementos do grupo:

| Estudante | Síntese das responsabilidades principais |
|---|---|
| **Diogo Costa** | Criação e estruturação inicial do repositório e da arquitetura em camadas do backend Express, configuração base do Prisma/PostgreSQL, migração e CRUD de utilizadores, e primeira versão da documentação técnica. |
| **Rodrigo Nogueira** | Persistência de projetos com Prisma ORM, módulo de validação de dados e tratamento centralizado de erros no backend, desenvolvimento da base do frontend em React + Vite, proteção das rotas de utilizadores/script administrativo e revisão final dos testes e do `README.md`. |
| **Ricardo Kanhoca** | Implementação de autenticação e autorização (JWT, `bcryptjs`, *rate limiting*), gestão de equipas e tarefas (backend e frontend), comunicação assíncrona com RabbitMQ e tempo real com WebSockets, cliente independente CLI, `compose.yaml` e suite de testes automatizados. |

Todos os elementos participaram na integração, revisão cruzada e validação local dos fluxos completos da aplicação para a defesa individual.

---

## 14. Matriz de conformidade com o enunciado

| Requisito do Enunciado | Implementação no projeto |
|---|---|
| Interface Web organizada em páginas e componentes | React + React Router (`Login`, `Register`, `Projects`, `Teams`, `ProjectTasks`) e componentes `Field`, `Message` e `ProjectItem`, com estados de carregamento, vazio, erro e sucesso. |
| API principal REST/HTTP/JSON | Express 5 com endpoints consistentes para `/auth`, `/users`, `/projects`, `/teams` e `/projects/:projectId/tasks`. |
| Técnica de comunicação alternativa | Servidor WebSocket autenticado (`ws://localhost:3000/ws`) integrado na página de tarefas. |
| Técnica de comunicação assíncrona | RabbitMQ (`amqplib`) com fila durável `project-manager.events` e worker consumidor dedicado. |
| ORM e persistência | PostgreSQL + Prisma ORM com 5 modelos, 4 enums, chaves estrangeiras e 4 migrações versionadas. |
| Autenticação, autorização e segurança | Hash `bcryptjs`, JWT `HS256`, *rate limit* no login, controlo por papéis (`USER`/`ADMIN` e `OWNER`/`MEMBER`) e validação no servidor. |
| API documentada para clientes externos | Contrato HTTP/JSON, autenticação, exemplos de *payloads* e códigos de erro documentados nas secções 6 e 7. |
| Programa cliente independente | Aplicação CLI Node.js em `client/` executada em processo autónomo, com operações de consulta e alteração. |
| Testes e qualidade | Testes unitários e de integração (`node:test`) cobrindo validações, autenticação/autorização, equipas/projetos/tarefas, CLI e eventos (`pass 6, fail 0`). |

---

## 15. Roteiro de demonstração integrada

1. Iniciar `docker compose up -d` e confirmar PostgreSQL (`5432`) e RabbitMQ (`5672` / `http://localhost:15672`) ativos.
2. Aplicar migrações (`npx prisma migrate deploy`) e iniciar o backend (`npm start` em `backend/`) e o frontend (`npm run dev` em `frontend/`).
3. Registar dois utilizadores na interface Web, criar uma equipa e associar o segundo utilizador pelo email.
4. Criar um projeto associado à equipa e abrir a respetiva página de tarefas com os dois utilizadores em simultâneo.
5. Criar e atualizar o estado de uma tarefa numa sessão, observando a atualização imediata via RabbitMQ → Worker → WebSocket na outra sessão.
6. Demonstrar controlo de acessos tentando aceder a recursos protegidos sem token (`401`) ou com utilizador externo (`403`/`404`), e promover um utilizador com `npm run make-admin -- <email>` para demonstrar a vista `ADMIN`.
7. Executar o cliente independente (`cd client && node index.js`), consultar projetos/tarefas e criar/concluir uma tarefa a partir do terminal.
8. Executar `npm test` na pasta `backend/` (`pass 6, fail 0`) e reiniciar o backend para evidenciar a persistência dos dados no PostgreSQL.

---

## 16. Limitações conhecidas e evolução futura

- **Carregamento inicial de dados:** não é aplicado um *seed* automático para evitar sobrepor dados locais; a criação de dados de demonstração segue os passos rápidos da secção 11 (ou o modo `--demo` do cliente CLI).
- **Armazenamento do token na Web:** o frontend guarda o JWT em `localStorage`; num contexto de produção exposto na Internet, seria recomendável migrar para cookies `HttpOnly`, `Secure` e `SameSite` combinados com proteção CSRF.
- **Edição avançada na UI:** a API REST suporta edição completa de equipas e de todos os atributos das tarefas (`title`, `description`, `priority`, `dueDate`, `assigneeId`), enquanto a interface Web simplifica a interação rápida focando-se na criação completa e na transição direta de estado (`TODO` / `IN_PROGRESS` / `DONE`).

---

## 17. Conclusão

O desenvolvimento desta plataforma permitiu integrar, numa solução única e coerente, uma interface Web em React, uma API REST em Node.js/Express, persistência relacional com PostgreSQL e Prisma ORM, mecanismos de autenticação e autorização com JWT e `bcryptjs`, comunicação assíncrona com RabbitMQ, notificações em tempo real por WebSockets, um cliente CLI autónomo e testes automatizados, consolidando na prática os conteúdos de Engenharia e Desenvolvimento de Software trabalhados ao longo da unidade curricular.
