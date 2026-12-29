# Plataforma de Gestão de Projetos e Tarefas

**Unidade Curricular:** Laboratório de Desenvolvimento de Software<br>
**Ano letivo:** 2026/2027<br>
**Projeto:** Projeto Aplicado — desenvolvimento colaborativo de uma aplicação integrada<br>
**Tecnologias principais:** Node.js, Express, React, PostgreSQL, Prisma ORM, REST/JSON, JWT, RabbitMQ e WebSockets<br>
**Elementos do grupo:** Diogo Costa, Rodrigo Nogueira e Ricardo Kanhoca

---

## 1. Enquadramento e objetivo

O projeto consiste no desenvolvimento de uma plataforma Web para gestão colaborativa de projetos, equipas e tarefas. A aplicação permite registar e autenticar utilizadores, criar projetos individuais ou associados a equipas, gerir membros, organizar tarefas, atribuir responsáveis e acompanhar o estado e a prioridade do trabalho.

A solução segue uma arquitetura cliente-servidor. O frontend é desenvolvido em React e comunica com o backend através de uma API REST/HTTP/JSON. O backend, desenvolvido com Node.js e Express, aplica as regras de negócio, autentica e autoriza os pedidos e utiliza o Prisma ORM para persistir os dados em PostgreSQL. A comunicação assíncrona entre componentes é realizada através de RabbitMQ e as atualizações em tempo real são distribuídas por WebSockets autenticados.

O repositório inclui ainda um cliente independente de linha de comandos (CLI), executado como processo separado do frontend, que consome a mesma API para consultar projetos, equipas e tarefas e para criar ou atualizar tarefas.

### 1.1. Tipos de utilizador

A aplicação define dois papéis principais:

- **`USER`** — pode consultar os seus próprios projetos, os projetos das equipas a que pertence e gerir as equipas/projetos/tarefas de acordo com as permissões definidas no backend.
- **`ADMIN`** — pode consultar e gerir os recursos abrangidos pelas operações administrativas, sem ficar limitado à propriedade normal dos recursos.

A autorização é verificada no backend. O cliente não pode atribuir a si próprio um papel, escolher o proprietário de um projeto ou contornar as permissões através dos dados enviados no pedido.

### 1.2. Funcionalidades principais

- Registo de utilizadores e autenticação por email e password.
- Hash de passwords com bcrypt e autenticação por JWT.
- Criação, consulta, atualização e eliminação de projetos.
- Criação e gestão de equipas, incluindo associação e remoção de membros por email/identificador.
- Associação opcional de projetos a equipas.
- Criação, consulta, atualização e eliminação de tarefas associadas a projetos.
- Definição de descrição, estado, prioridade, data limite e responsável da tarefa.
- Verificação de permissões de acesso a projetos, equipas e tarefas.
- Publicação assíncrona de eventos de tarefas por RabbitMQ.
- Notificações de alterações em tempo real através de WebSockets autenticados.
- Cliente independente em Node.js para consumir a API.

## 2. Tecnologias utilizadas

As versões abaixo correspondem ao ambiente de desenvolvimento observado durante a preparação da versão de demonstração em dezembro de 2026. As versões efetivamente instaladas podem ser consultadas com `node --version`, `npm.cmd list --depth=0` e `docker compose version`.

| Tecnologia | Finalidade | Versão observada / referência |
|---|---|---|
| Node.js | Execução do backend e do cliente independente | 24.24.0 no ambiente de desenvolvimento; cliente requer Node.js >= 20 |
| npm | Gestão de dependências e scripts | 11.21.3 no ambiente de desenvolvimento |
| Express | Framework HTTP e rotas da API | 5.3.x |
| React / React DOM | Interface Web | 19.3.x |
| Vite | Servidor de desenvolvimento e build do frontend | 8.4.x |
| React Router DOM | Navegação entre páginas | 7.18.x |
| PostgreSQL | Base de dados relacional | 16 (imagem `postgres:16-alpine`) |
| Prisma ORM / Prisma Client | Modelação, migrações e acesso à base de dados | 6.19.3 |
| JWT / `jsonwebtoken` | Emissão e validação de tokens | 9.0.x |
| `bcryptjs` | Hash e verificação de passwords | 3.0.x |
| `express-rate-limit` | Limitação de tentativas de login | 8.7.x |
| RabbitMQ | Broker de mensagens para comunicação assíncrona | Imagem `rabbitmq:3-management-alpine` |
| `amqplib` | Cliente AMQP para Node.js | 0.10.x |
| WebSocket (`ws`) | Comunicação bidirecional em tempo real | 8.x |
| Docker Desktop / Docker Compose | Execução local de PostgreSQL e RabbitMQ | Conforme instalação local |

## 3. Arquitetura e organização do projeto

A aplicação está dividida em quatro componentes executáveis e integrados:

1. **Frontend React:** interface Web para autenticação, projetos, equipas e tarefas.
2. **Backend/API Express:** valida pedidos, aplica regras de negócio, autentica utilizadores e disponibiliza os endpoints REST e o endpoint WebSocket.
3. **Persistência PostgreSQL/Prisma:** armazena utilizadores, projetos, equipas, membros e tarefas.
4. **Comunicação assíncrona:** RabbitMQ recebe eventos de domínio; um worker processa-os e o WebSocket Hub envia atualizações aos utilizadores autorizados que estão ligados.

Existe ainda o **cliente independente CLI**, que comunica exclusivamente com a API HTTP. Não acede diretamente à base de dados nem depende do frontend.

### 3.1. Estrutura principal

```text
project-manager/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── scripts/
│   │   └── makeAdmin.js
│   ├── tests/
│   │   ├── validation.test.js
│   │   └── integration.test.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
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
│   │   ├── components/
│   │   ├── pages/
│   │   ├── api.js
│   │   ├── realtime.js
│   │   ├── session.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── infra/
│   └── postgres/
│       └── init-test-db.sql
├── compose.yaml
├── IMPLEMENTACAO-SETUP.md
├── .gitignore
└── README.md
```

### 3.2. Responsabilidades do backend

| Componente | Responsabilidade |
|---|---|
| `src/server.js` | Cria o servidor HTTP, associa o WebSocket Hub, inicia o Event Bus/RabbitMQ e encerra os serviços de forma controlada. |
| `src/app.js` | Configura o Express, CORS, JSON, rotas e tratamento centralizado de erros. |
| `src/config/env.js` | Carrega e valida as variáveis de ambiente obrigatórias, incluindo `DATABASE_URL` e `JWT_SECRET`. |
| `src/config/prisma.js` | Disponibiliza o cliente Prisma aos serviços. |
| `src/routes/` | Define endpoints HTTP e associa middleware e controllers. |
| `src/controllers/` | Valida dados dos pedidos, chama os serviços e constrói respostas HTTP. |
| `src/services/` | Implementa a lógica de negócio e as operações sobre a persistência. |
| `src/services/eventBus.js` | Publica e consome eventos através de RabbitMQ. |
| `src/services/eventWorker.js` | Processa eventos de domínio e encaminha notificações para o WebSocket Hub. |
| `src/services/websocketHub.js` | Autentica ligações WebSocket e distribui eventos aos utilizadores autorizados. |
| `src/middleware/auth.js` | Valida JWT e aplica regras de autenticação/autorização. |
| `src/utils/validation.js` | Contém funções de validação reutilizadas pelos controllers. |
| `prisma/schema.prisma` | Define os modelos, enums, relações e restrições da base de dados. |
| `prisma/migrations/` | Guarda as migrações do esquema da base de dados. |
| `tests/` | Contém testes unitários de validação e testes de integração da API/cliente/eventos. |

### 3.3. Percurso de um pedido REST

1. O cliente (frontend ou CLI) envia um pedido HTTP para a API.
2. O Express encaminha o pedido para a rota correspondente.
3. Nas rotas protegidas, o middleware valida o token JWT e identifica o utilizador em `req.user`.
4. O controller valida os parâmetros, os dados recebidos e as regras aplicáveis.
5. O controller chama o service responsável pela operação.
6. O service usa Prisma ORM para consultar ou alterar dados no PostgreSQL.
7. O controller devolve uma resposta HTTP/JSON com o código apropriado.
8. Quando uma operação de tarefa cria, atualiza ou elimina uma tarefa, é também publicado um evento de domínio para processamento assíncrono.

### 3.4. Percurso de um evento assíncrono e atualização em tempo real

1. Uma operação de tarefa é validada e persistida no PostgreSQL.
2. O backend publica um evento, por exemplo `task.created`, `task.updated` ou `task.deleted`, na fila durável `project-manager.events` do RabbitMQ.
3. O Event Worker consome a mensagem, consulta os destinatários autorizados da equipa/projeto e prepara a notificação.
4. O WebSocket Hub envia o evento aos clientes ligados que correspondem aos destinatários. Os administradores também recebem os eventos.
5. O frontend recebe a mensagem WebSocket e atualiza a vista de tarefas, sem depender de uma nova ação do utilizador.

Se RabbitMQ estiver temporariamente indisponível, o Event Bus tenta restabelecer a ligação. A operação REST de tarefa não fica dependente da conclusão da notificação; a publicação pode falhar temporariamente e é registada no terminal do backend.

## 4. Modelo de dados e persistência

O esquema Prisma contém cinco modelos principais e quatro enums.

### 4.1. Modelos

#### `User`

| Campo | Descrição |
|---|---|
| `id` | Identificador único, gerado automaticamente. |
| `name` | Nome apresentado do utilizador. |
| `email` | Email único, utilizado no login e na associação de membros. |
| `username` | Nome de utilizador único. |
| `passwordHash` | Hash bcrypt da password; nunca deve ser devolvido pela API. |
| `role` | Papel `USER` ou `ADMIN`; por omissão `USER`. |

Um utilizador pode ser proprietário de projetos e equipas, membro de várias equipas, responsável por tarefas e criador de tarefas.

#### `Project`

| Campo | Descrição |
|---|---|
| `id` | Identificador único. |
| `name` | Nome do projeto. |
| `createdAt` | Data/hora de criação. |
| `ownerId` | Identificador do utilizador proprietário. |
| `teamId` | Identificador opcional da equipa associada. |

Um projeto pertence a um utilizador e pode estar associado a uma equipa. Um projeto pode conter várias tarefas. O modelo atual não possui um campo `description` para projetos.

#### `Team`

| Campo | Descrição |
|---|---|
| `id` | Identificador único. |
| `name` | Nome da equipa. |
| `description` | Descrição opcional, até 500 caracteres. |
| `createdAt` | Data/hora de criação. |
| `ownerId` | Utilizador proprietário da equipa. |

Ao criar uma equipa, o proprietário é automaticamente registado como membro com papel `OWNER`.

#### `TeamMember`

| Campo | Descrição |
|---|---|
| `teamId` | Identificador da equipa. |
| `userId` | Identificador do utilizador membro. |
| `role` | Papel na equipa: `OWNER` ou `MEMBER`. |
| `joinedAt` | Data/hora de associação. |

A chave primária é composta por `teamId` e `userId`, impedindo a associação duplicada do mesmo utilizador à mesma equipa.

#### `Task`

| Campo | Descrição |
|---|---|
| `id` | Identificador único. |
| `title` | Título da tarefa, obrigatório, até 150 caracteres. |
| `description` | Descrição opcional, até 2000 caracteres. |
| `status` | Estado: `TODO`, `IN_PROGRESS` ou `DONE`. |
| `priority` | Prioridade: `LOW`, `MEDIUM` ou `HIGH`. |
| `dueDate` | Data limite opcional. |
| `createdAt` / `updatedAt` | Datas de criação e última atualização. |
| `projectId` | Projeto a que a tarefa pertence. |
| `assigneeId` | Utilizador responsável, opcional. |
| `createdById` | Utilizador que criou a tarefa. |

### 4.2. Relações principais

- `User 1:N Project`: um utilizador pode possuir vários projetos.
- `User 1:N Team`: um utilizador pode ser proprietário de várias equipas.
- `User N:M Team`: relação concretizada pelo modelo associativo `TeamMember`.
- `Team 1:N Project`: uma equipa pode ter vários projetos; a associação do projeto é opcional.
- `Project 1:N Task`: um projeto pode conter várias tarefas.
- `User 1:N Task` como responsável (`assignee`) e como criador (`createdBy`).

As regras de eliminação estão definidas nas relações Prisma. A eliminação de um projeto elimina as respetivas tarefas; a eliminação de uma equipa remove as associações da equipa e os projetos ficam sem equipa associada (`teamId` passa a `null`); a eliminação de um utilizador pode afetar os recursos que lhe pertencem, de acordo com as relações configuradas.

### 4.3. Enums

| Enum | Valores |
|---|---|
| `Role` | `USER`, `ADMIN` |
| `TeamMemberRole` | `OWNER`, `MEMBER` |
| `TaskStatus` | `TODO`, `IN_PROGRESS`, `DONE` |
| `TaskPriority` | `LOW`, `MEDIUM`, `HIGH` |

### 4.4. Migrações

O repositório mantém migrações Prisma para a criação inicial dos utilizadores, projetos, autenticação e os modelos de equipas/tarefas. Para preparar uma base de dados nova, aplicar as migrações versionadas com `prisma migrate deploy` e gerar o Prisma Client com `prisma generate`.

Não se deve editar manualmente a base de dados de produção para contornar o histórico de migrações. Alterações ao modelo devem ser acompanhadas de uma nova migração versionada.

## 5. Instalação e execução local

A execução local da interface, backend/API, PostgreSQL e RabbitMQ é necessária para demonstrar a aplicação. O cliente independente pode ser iniciado num terminal separado e não exige que o frontend esteja ativo.

### 5.1. Pré-requisitos

- Windows 10/11, macOS ou Linux.
- Node.js 22.12 ou superior (o ambiente de desenvolvimento utilizado foi Node.js 24.24.0).
- npm.
- Docker Desktop com Docker Compose, ou serviços PostgreSQL/RabbitMQ configurados manualmente.
- Git para obter o repositório.

### 5.2. Obter o código e iniciar Docker

Depois de clonar o repositório partilhado, abrir um terminal na raiz do projeto:

```powershell
cd project-manager
docker compose up -d
docker compose ps
```

O `compose.yaml` inicia:

| Serviço | Imagem | Porta | Utilização |
|---|---|---:|---|
| PostgreSQL | `postgres:16-alpine` | `5432` | Base de dados principal `project_manager` e base de dados de teste `project_manager_test`. |
| RabbitMQ | `rabbitmq:3-management-alpine` | `5672` | Protocolo AMQP utilizado pelo backend. |
| RabbitMQ Management | incluído na imagem RabbitMQ | `15672` | Interface Web de administração do broker. |

Credenciais locais de desenvolvimento definidas no `compose.yaml`:

```text
PostgreSQL database: project_manager
PostgreSQL user:     project_manager
PostgreSQL password: project_manager_dev
RabbitMQ username:   project_manager
RabbitMQ password:   project_manager_dev
```

Estas credenciais são exclusivamente para desenvolvimento local. Não devem ser reutilizadas em produção.

O painel RabbitMQ Management fica disponível em `http://localhost:15672`.

Verificar as portas no PowerShell:

```powershell
Test-NetConnection localhost -Port 5432
Test-NetConnection localhost -Port 5672
```

### 5.3. Configurar e executar o backend

Abrir um terminal na pasta `backend`:

```powershell
cd backend
npm.cmd install
```

Criar o ficheiro local de ambiente, sem substituir um `.env` que já contenha configurações próprias:

```powershell
Copy-Item .env.example .env
```

Editar `backend/.env` e confirmar os valores:

```env
DATABASE_URL="postgresql://project_manager:project_manager_dev@localhost:5432/project_manager?schema=public"
JWT_SECRET=COLOCAR_UMA_CHAVE_ALEATORIA_COM_PELO_MENOS_32_CARACTERES
CORS_ORIGIN="http://localhost:5173"
PORT=3000
AMQP_URL="amqp://project_manager:project_manager_dev@localhost:5672"
```

O `JWT_SECRET` deve ser aleatório e ter pelo menos 32 caracteres. Pode ser gerado com:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Validar o esquema, aplicar as migrações e gerar o Prisma Client:

```powershell
npx.cmd prisma validate
npx.cmd prisma migrate deploy
npx.cmd prisma generate
```

Iniciar o backend:

```powershell
npm.cmd start
```

O backend disponibiliza:

- API HTTP: `http://localhost:3000`
- Health check: `http://localhost:3000/health`
- WebSocket: `ws://localhost:3000/ws`

No arranque, o backend tenta ligar-se ao RabbitMQ e declara a fila `project-manager.events`. Se o broker ainda não estiver pronto, são feitas novas tentativas de ligação.

### 5.4. Configurar e executar o frontend

Abrir outro terminal na pasta `frontend`:

```powershell
cd frontend
npm.cmd install
```

Criar/editar `frontend/.env` com os endereços da API e WebSocket:

```env
VITE_API_URL=http://localhost:3000
VITE_WS_URL=ws://localhost:3000/ws
```

Validar a compilação:

```powershell
npm.cmd run build
```

Iniciar a interface:

```powershell
npm.cmd run dev
```

A aplicação fica disponível em `http://localhost:5173`.

### 5.5. Abrir o Prisma Studio

Num terminal na pasta `backend`:

```powershell
npx.cmd prisma studio
```

O Prisma Studio fica disponível em `http://localhost:5555` e permite consultar os modelos `User`, `Project`, `Team`, `TeamMember` e `Task`.

### 5.6. Criar uma conta de administrador

O registo normal cria utilizadores com o papel `USER`. Para promover uma conta registada a `ADMIN`, executar na pasta `backend`:

```powershell
npm.cmd run make-admin -- email@exemplo.pt
```

Substituir o email pelo da conta a promover. Este script é uma operação administrativa local e não deve ser exposto a utilizadores comuns.

### 5.7. Cliente independente

O cliente CLI é executado em processo separado. Numa nova janela de terminal:

```powershell
cd client
node index.js
```

O programa pede email e password, autentica-se na API e apresenta um menu para:

1. Consultar projetos.
2. Consultar equipas.
3. Consultar tarefas de um projeto.
4. Criar uma tarefa num projeto.
5. Marcar uma tarefa como concluída.
0. Sair.

O cliente utiliza `http://localhost:3000` como URL base por omissão. Para apontar para outro endereço, definir `API_BASE_URL` no ambiente do processo.

Também existe um modo de demonstração automatizada que autentica um utilizador, consulta projetos e tarefas, cria uma tarefa e altera o respetivo estado para `DONE`. Este modo altera a base de dados e deve ser usado apenas com uma conta/projeto de demonstração:

```powershell
$env:API_BASE_URL = "http://localhost:3000"
$env:CLIENT_EMAIL = "utilizador@exemplo.pt"
$env:CLIENT_PASSWORD = "PASSWORD_DE_DEMONSTRACAO"
$env:CLIENT_PROJECT_ID = "2"
node index.js --demo
```

Não guardar passwords reais no repositório nem em scripts versionados. Limpar as variáveis temporárias no final da demonstração:

```powershell
Remove-Item Env:CLIENT_EMAIL, Env:CLIENT_PASSWORD, Env:CLIENT_PROJECT_ID, Env:API_BASE_URL -ErrorAction SilentlyContinue
```

## 6. API REST disponibilizada a clientes externos

A API principal utiliza HTTP e JSON e constitui a fronteira de acesso aos dados e às regras de negócio. O frontend e o cliente independente consomem os mesmos endpoints. O facto de a API ser consumível por clientes externos não significa que todas as operações sejam anónimas: as rotas protegidas exigem JWT.

**Base URL local:** `http://localhost:3000`<br>
**Formato:** `application/json`<br>
**Autenticação:** `Authorization: Bearer <token>`

### 6.1. Autenticação e utilizadores

| Método | Endpoint | Operação | Autenticação / autorização |
|---|---|---|---|
| `POST` | `/users` | Registar utilizador | Público |
| `POST` | `/auth/login` | Iniciar sessão e obter JWT | Público; limite de tentativas |
| `GET` | `/users` | Consultar utilizadores | `ADMIN` |
| `GET` | `/users/:id` | Consultar utilizador | Próprio utilizador ou `ADMIN` |
| `PUT` | `/users/:id` | Atualizar nome, email e/ou username | Próprio utilizador ou `ADMIN` |
| `DELETE` | `/users/:id` | Eliminar utilizador | Próprio utilizador ou `ADMIN` |

### 6.2. Projetos

Todas as rotas de projetos exigem autenticação.

| Método | Endpoint | Operação | Acesso |
|---|---|---|---|
| `GET` | `/projects` | Consultar projetos visíveis ao utilizador | Proprietário, membro da equipa associada ou `ADMIN` |
| `GET` | `/projects/:id` | Consultar um projeto | Proprietário, membro da equipa associada ou `ADMIN` |
| `POST` | `/projects` | Criar projeto | Utilizador autenticado |
| `PUT` | `/projects/:id` | Alterar nome do projeto | Proprietário, membro da equipa associada ou `ADMIN` |
| `DELETE` | `/projects/:id` | Eliminar projeto | Proprietário, membro da equipa associada ou `ADMIN` |

Exemplo de criação de projeto:

```http
POST /projects
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
  "name": "Portal de Eventos Académicos",
  "teamId": 1
}
```

`teamId` é opcional. Quando é enviado, o backend confirma que o utilizador tem acesso à equipa. O proprietário do projeto é obtido a partir do token autenticado e não é escolhido pelo cliente.

### 6.3. Equipas e membros

Todas as rotas de equipas exigem autenticação.

| Método | Endpoint | Operação | Acesso |
|---|---|---|---|
| `GET` | `/teams` | Consultar equipas visíveis | Proprietário, membro ou `ADMIN` |
| `GET` | `/teams/:id` | Consultar uma equipa | Proprietário, membro ou `ADMIN` |
| `POST` | `/teams` | Criar equipa | Utilizador autenticado |
| `PUT` | `/teams/:id` | Atualizar nome e descrição | Proprietário ou `ADMIN` |
| `DELETE` | `/teams/:id` | Eliminar equipa | Proprietário ou `ADMIN` |
| `POST` | `/teams/:id/members` | Adicionar membro por email | Proprietário ou `ADMIN` |
| `DELETE` | `/teams/:id/members/:userId` | Remover membro | Proprietário ou `ADMIN`; o proprietário da equipa não pode ser removido por esta operação |

Exemplo de criação de equipa:

```json
{
  "name": "Equipa de Desenvolvimento",
  "description": "Equipa responsável pela implementação da plataforma."
}
```

Exemplo de associação de membro:

```http
POST /teams/1/members
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
  "email": "membro@exemplo.pt"
}
```

O utilizador tem de estar previamente registado. A associação duplicada devolve `409 Conflict`.

### 6.4. Tarefas

As tarefas são recursos subordinados a um projeto. Todas as operações exigem autenticação e o utilizador tem de ter acesso ao projeto.

| Método | Endpoint | Operação |
|---|---|---|
| `GET` | `/projects/:projectId/tasks` | Listar tarefas do projeto |
| `GET` | `/projects/:projectId/tasks/:taskId` | Consultar uma tarefa |
| `POST` | `/projects/:projectId/tasks` | Criar tarefa |
| `PUT` | `/projects/:projectId/tasks/:taskId` | Atualizar tarefa |
| `DELETE` | `/projects/:projectId/tasks/:taskId` | Eliminar tarefa |

Exemplo de criação de tarefa:

```http
POST /projects/2/tasks
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
  "title": "Preparar a documentação técnica",
  "description": "Documentar a instalação, arquitetura, API e testes.",
  "status": "TODO",
  "priority": "MEDIUM",
  "dueDate": "2027-01-15T17:00:00.000Z",
  "assigneeId": 6
}
```

Os campos `description`, `status`, `priority`, `dueDate` e `assigneeId` são opcionais. Por omissão, o estado é `TODO` e a prioridade é `MEDIUM`. O responsável, quando indicado, tem de pertencer à equipa associada ao projeto; num projeto sem equipa, a regra permite atribuir ao proprietário do projeto. O papel `ADMIN` tem a exceção definida no service.

Estados permitidos: `TODO`, `IN_PROGRESS`, `DONE`.<br>
Prioridades permitidas: `LOW`, `MEDIUM`, `HIGH`.

### 6.5. Health check

| Método | Endpoint | Operação |
|---|---|---|
| `GET` | `/health` | Confirma que a API HTTP está ativa; responde `{ "status": "ok" }` |

### 6.6. Formato de autenticação

Depois de um login bem-sucedido, a API devolve um JWT e os dados públicos do utilizador. Os pedidos protegidos devem incluir:

```http
Authorization: Bearer <token>
```

O token é assinado com HS256 e tem validade de uma hora. O endpoint WebSocket utiliza o token no subprotocolo descrito na secção 7; não se deve colocar o token na query string.

### 6.7. Códigos de resposta e erros

| Código | Significado |
|---|---|
| `200` | Pedido realizado com sucesso |
| `201` | Recurso criado |
| `400` | Dados, parâmetros, identificador, estado ou prioridade inválidos |
| `401` | Autenticação em falta, token inválido/expirado ou credenciais inválidas |
| `403` | Utilizador autenticado sem permissão para a operação |
| `404` | Rota ou recurso não encontrado, ou recurso não acessível ao utilizador |
| `409` | Email/username duplicado ou membro já associado |
| `429` | Limite de tentativas de login atingido |
| `500` | Erro interno do servidor |

As respostas de erro usam o formato JSON:

```json
{
  "error": "Descrição do erro."
}
```

## 7. Comunicação alternativa e assíncrona

### 7.1. WebSockets

A aplicação disponibiliza um servidor WebSocket no caminho:

```text
ws://localhost:3000/ws
```

A ligação é autenticada. O cliente WebSocket deve negociar os subprotocolos `project-manager` e o JWT da sessão. No frontend, esta ligação é criada em `frontend/src/realtime.js`.

Depois de a ligação ser aceite, o servidor envia um evento `connection.ready`. As alterações de tarefas podem originar notificações com os tipos:

- `task.created`
- `task.updated`
- `task.deleted`

A mensagem inclui os identificadores relevantes (`projectId`, `teamId`, `taskId`, `actorId`), os dados da tarefa e a data de emissão. O WebSocket Hub distribui o evento apenas aos utilizadores ligados que pertencem ao conjunto de destinatários calculado pelo worker; os utilizadores `ADMIN` também recebem os eventos.

### 7.2. RabbitMQ e processamento assíncrono

O backend utiliza RabbitMQ através de AMQP. A fila durável utilizada é:

```text
project-manager.events
```

O `eventBus.js` publica mensagens JSON persistentes e mantém um consumidor com acknowledgements. O `eventWorker.js` processa os eventos e encaminha-os para o WebSocket Hub. A ligação ao broker é iniciada pelo servidor e são agendadas tentativas de reconexão quando a ligação cai.

A integração funcional é demonstrada quando um utilizador cria ou atualiza uma tarefa: o backend persiste a alteração, publica o evento no RabbitMQ, o worker processa a mensagem e os membros autorizados com sessão WebSocket ativa recebem a notificação.

### 7.3. Verificação da comunicação

- Confirmar que o backend apresenta `RabbitMQ ligado; fila 'project-manager.events' pronta.` no terminal.
- Abrir `http://localhost:15672` e autenticar com as credenciais locais do `compose.yaml`.
- Consultar **Queues and Streams** e verificar a fila `project-manager.events`.
- Abrir a mesma página de tarefas com dois utilizadores autorizados ligados à mesma equipa.
- Criar ou atualizar uma tarefa numa sessão e confirmar que a outra sessão recebe a atualização em tempo real.

Uma fila com zero mensagens pendentes não significa necessariamente que o mecanismo não funcionou: o worker pode consumir e confirmar mensagens imediatamente.

## 8. Segurança, validação e regras de negócio

A validação é realizada no backend, independentemente das validações presentes na interface.

### 8.1. Validações principais

- Nome de utilizador: obrigatório, até 100 caracteres.
- Email: formato validado; email único.
- Username: obrigatório, até 50 caracteres; username único.
- Password: entre 8 e 72 bytes, compatível com o limite utilizado por bcrypt.
- Nome de projeto e de equipa: obrigatório, até 100 caracteres.
- Descrição de equipa: opcional, até 500 caracteres.
- Título de tarefa: obrigatório, até 150 caracteres.
- Descrição de tarefa: opcional, até 2000 caracteres.
- Identificadores: inteiros positivos dentro do limite suportado.
- Estado e prioridade de tarefa: apenas valores definidos nos enums.
- Data limite: validada antes de persistir.
- Responsável da tarefa: tem de cumprir as regras de associação ao projeto/equipa.

### 8.2. Medidas de segurança

| Risco | Medida implementada |
|---|---|
| Exposição de passwords | Hash bcrypt; o hash não é incluído nas respostas públicas da API. |
| Acesso a endpoints protegidos | Middleware valida JWT e identifica o utilizador. |
| Token falsificado ou expirado | JWT assinado com HS256 e validade de uma hora. |
| Acesso indevido a projetos/equipas/tarefas | Services filtram recursos pela propriedade, participação na equipa ou papel `ADMIN`. |
| Cliente tentar escolher o proprietário ou papel | Proprietário e papel são determinados pelo backend e pela sessão autenticada. |
| Tentativas repetidas de login | Limite de 10 tentativas falhadas por IP em 15 minutos. |
| Exposição de segredos | Variáveis de ambiente e ficheiros `.env`/`.env.test` ignorados pelo Git. |
| Erros internos | Middleware centralizado devolve mensagem genérica ao cliente e regista detalhes no terminal de desenvolvimento. |
| WebSocket não autorizado | O token é validado durante o upgrade da ligação; os eventos são enviados apenas aos destinatários autorizados. |

**Limitação conhecida:** o token de sessão do frontend é guardado no `localStorage`. Em produção, deve ser ponderado um mecanismo de sessão mais resistente a XSS, por exemplo cookies `HttpOnly`, `Secure` e `SameSite`, acompanhado das medidas adequadas de proteção CSRF.

## 9. Cliente independente

O cliente independente está implementado na pasta `client/` e é uma aplicação Node.js autónoma, executada como processo separado do React.

O cliente:

- autentica-se através de `POST /auth/login`;
- guarda o JWT apenas na memória durante a execução;
- consulta projetos e equipas;
- consulta tarefas de um projeto;
- cria uma tarefa;
- atualiza o estado de uma tarefa para `DONE`;
- apresenta mensagens compreensíveis para erros HTTP e indisponibilidade da API.

O cliente consome exclusivamente a API documentada e não acede diretamente ao PostgreSQL nem importa componentes internos do frontend.

O modo `--demo`, utilizado também no teste de integração, autentica-se, confirma que o projeto indicado está acessível, consulta tarefas, cria uma tarefa e atualiza o estado dessa tarefa para `DONE`. Este modo deixa um registo de demonstração na base de dados.

## 10. Testes e qualidade

O backend utiliza o test runner nativo do Node.js (`node:test`). Existem testes unitários de validação e testes de integração de fluxos da API, autorização, equipas, projetos, tarefas, cliente independente e, quando configurado `TEST_AMQP_URL`, RabbitMQ/WebSocket.

### 10.1. Testes unitários

Executar na pasta `backend`:

```powershell
npm.cmd run test:unit
```

Os cinco testes unitários já foram executados no ambiente de desenvolvimento com o resultado `5 passed, 0 failed`. Cobrem a validação de identificadores, texto, email, password, enums e datas.

### 10.2. Preparar a base de dados de integração

**Atenção:** os testes de integração eliminam e recriam dados na base de dados indicada por `TEST_DATABASE_URL`. É obrigatório utilizar uma base de dados exclusiva de testes cujo nome contenha `test`. Nunca apontar `TEST_DATABASE_URL` para `project_manager`.

O `compose.yaml` inclui um script que cria `project_manager_test` na primeira inicialização de um volume PostgreSQL novo. Se o volume já existia antes da inclusão desse script, verificar a existência da base de dados:

```powershell
docker compose exec postgres psql -U project_manager -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='project_manager_test';"
```

Se não existir, criar uma única vez:

```powershell
docker compose exec postgres psql -U project_manager -d postgres -c "CREATE DATABASE project_manager_test;"
```

Criar o ficheiro `.env.test` a partir do exemplo:

```powershell
Copy-Item .env.test.example .env.test
```

O exemplo contém:

```env
TEST_DATABASE_URL="postgresql://project_manager:project_manager_dev@localhost:5432/project_manager_test?schema=public"
TEST_JWT_SECRET="test-secret-project-manager-2026-27-only"
TEST_AMQP_URL="amqp://project_manager:project_manager_dev@localhost:5672"
```

`TEST_AMQP_URL` ativa também o cenário RabbitMQ/WebSocket. Para testar apenas os fluxos REST/CLI, pode ser omitida, mas a comunicação em tempo real deve ser validada separadamente.

### 10.3. Aplicar migrações à base de dados de teste (Windows PowerShell)

Na pasta `backend`, definir temporariamente `DATABASE_URL` para a base de dados exclusiva de testes e aplicar as migrações:

```powershell
$env:DATABASE_URL = "postgresql://project_manager:project_manager_dev@localhost:5432/project_manager_test?schema=public"
npx.cmd prisma migrate deploy
Remove-Item Env:DATABASE_URL
```

Este procedimento aplica as migrações versionadas a `project_manager_test` sem alterar a base de dados principal. O ficheiro `backend/.env.test` continua a fornecer `TEST_DATABASE_URL` ao processo de testes.

### 10.4. Executar testes de integração e suite completa

Com Docker/PostgreSQL ativos e, para o teste de eventos, RabbitMQ ativo:

```powershell
npm.cmd run test:integration
npm.cmd test
```

A suite de integração verifica, entre outros cenários:

- uma rota protegida sem token devolve `401`;
- registo e login de proprietário, membro e utilizador externo;
- criação de equipa e associação de membro;
- criação de projeto associado à equipa;
- criação e consulta de tarefas;
- acesso do membro ao projeto partilhado e bloqueio de acesso ao utilizador externo;
- execução do cliente CLI como processo separado, com consulta e alteração de tarefa;
- envio/receção de evento via RabbitMQ e WebSocket quando `TEST_AMQP_URL` está definido;
- rejeição de membro duplicado e de dados de tarefa inválidos.

**Estado de validação a 29/12/2026:** os testes unitários passaram (5/5). A suite de integração foi adicionada, mas ainda precisa de uma execução final bem-sucedida depois de confirmar que as migrações foram aplicadas à base de dados `project_manager_test`. Uma execução anterior falhou porque a tabela `Task` não existia nessa base de dados, após o script de migração ter encontrado um erro de execução `spawnSync npx.cmd EINVAL` no Windows. Não considerar os testes de integração concluídos até obter `fail 0`.

## 11. Dados de demonstração

Não existe atualmente um mecanismo automático de seed para preencher todos os modelos. Os dados de demonstração foram criados através da interface Web e/ou do cliente independente, e podem ser reproduzidos seguindo estes passos:

1. Registar pelo menos dois utilizadores através de `/register` ou `POST /users`.
2. Autenticar o primeiro utilizador.
3. Criar uma equipa na página **Equipas**.
4. Adicionar à equipa o segundo utilizador, utilizando o email com que foi registado.
5. Criar projetos associados à equipa.
6. Criar tarefas nos projetos e testar as alterações de estado/prioridade.
7. Abrir o mesmo projeto com a sessão de outro membro da equipa para demonstrar as permissões e WebSockets.

### 11.1. Conjunto de demonstração observado

Na base de dados local utilizada em 29/12/2026 foram observados os seguintes registos:

| Modelo | Registos observados |
|---|---:|
| `User` | 4 |
| `Team` | 1 |
| `TeamMember` | 3 |
| `Project` | 3 |
| `Task` | 9 |

A equipa de demonstração tem o nome `Projeto_Final Gestão de Projetos`. Os três projetos observados são:

1. **Projeto Final — Gestão de Projetos**
2. **Portal de Eventos Académicos**
3. **Sistema de Inventário e Gestão de Stock**

As nove tarefas de demonstração incluem:

| Projeto | Tarefa | Estado observado |
|---|---|---|
| Projeto Final — Gestão de Projetos | Desenvolver a interface | `TODO` |
| Projeto Final — Gestão de Projetos | Implementar API REST | `IN_PROGRESS` |
| Projeto Final — Gestão de Projetos | Preparar documentação | `TODO` |
| Portal de Eventos Académicos | Planeamento e organização de eventos | `TODO` |
| Portal de Eventos Académicos | Gestão de inscrições | `IN_PROGRESS` |
| Portal de Eventos Académicos | Comunicação com participantes | `TODO` |
| Sistema de Inventário e Gestão de Stock | Catálogo de produtos | `DONE` |
| Sistema de Inventário e Gestão de Stock | Registo de movimentos de stock | `IN_PROGRESS` |
| Sistema de Inventário e Gestão de Stock | Alertas de stock mínimo | `TODO` |

Estes valores representam o estado observado na base de dados de demonstração em 29/12/2026; não são carregados automaticamente numa instalação nova. As descrições das primeiras tarefas devem ser revistas antes da apresentação final, caso ainda contenham textos provisórios como `TO DO` ou `IN_PROGRESS`.

## 12. Utilização de ferramentas de Inteligência Artificial

A utilização de ferramentas de IA é permitida no Projeto Aplicado desde que seja declarada. A declaração deve identificar as ferramentas efetivamente utilizadas, a finalidade e os contributos relevantes.

De acordo com a documentação de trabalho existente, o Claude foi utilizado como apoio à implementação da persistência de projetos, autenticação/autorização e frontend. O ChatGPT foi utilizado como apoio à análise de erros, revisão de código.

O grupo mantém a responsabilidade integral pelo código, decisões técnicas, testes, documentação e resultados. Todos os elementos estão capazes de conseguir explicar e justificar o trabalho entregue, incluindo as partes desenvolvidas com apoio de ferramentas de IA.

## 13. Elementos do grupo e colaboração

- Diogo Costa
- Rodrigo Nogueira
- Ricardo Kanhoca

O desenvolvimento é realizado num repositório Git partilhado. O histórico de commits e pull requests permite acompanhar a evolução do projeto e a participação dos elementos.<br>


## 14. Verificação dos requisitos do enunciado

O estado abaixo distingue funcionalidades implementadas, funcionalidades observadas na demonstração e validações ainda pendentes. Cada funcionalidade foi considerada concluída para avaliação quando integrada, executável está acompanhada de uma evidência de teste.

| Requisito | Estado documentado | Evidência / ação final |
|---|---|---|
| Interface Web com páginas e componentes reutilizáveis | Implementada | Registo, login, projetos, equipas e tarefas; rever estados de carregamento/erro e descrições provisórias antes da demonstração. |
| API principal REST/HTTP/JSON | Implementada | Endpoints de utilizadores, projetos, equipas, membros e tarefas descritos na secção 6. |
| ORM e persistência | Implementados | Prisma + PostgreSQL; cinco modelos e migrações. Verificar persistência após reiniciar os serviços. |
| Autenticação e autorização | Implementadas | JWT, papéis `USER`/`ADMIN`, propriedade e pertença a equipa. Manter evidências de pedidos sem token e de utilizador externo. |
| Validação, tratamento de erros e segurança | Implementados nos fluxos atuais | Validação no backend, bcrypt, rate limit no login e middleware de autorização; continuar a testar casos negativos. |
| Comunicação alternativa à REST | Implementada com WebSockets | Endpoint `/ws` autenticado, eventos de tarefas e atualização em tempo real da interface. Incluir captura/vídeo de uma demonstração com dois utilizadores. |
| Comunicação assíncrona | Implementada com RabbitMQ | Fila durável `project-manager.events`, Event Bus e Event Worker. Demonstrar publicação, consumo e efeito na aplicação. |
| API documentada e consumível por clientes externos | Documentada neste README | O cliente CLI usa apenas a API HTTP; confirmar que a documentação está alinhada com os endpoints efetivos. |
| Programa cliente independente | Implementado | `client/index.js`, processo Node.js autónomo; demonstrar consulta e alteração de tarefa sem frontend. |
| Testes automatizados | Parcialmente validados | Unitários 5/5 aprovados; integração implementada, mas requer migração e execução final bem-sucedida na base `project_manager_test`. |
| Execução local e configuração por ambiente | Implementadas | `compose.yaml`, `.env.example`, `.env.test.example` e instruções nesta documentação. Validar num ambiente limpo antes da submissão. |
| Dados de demonstração | Preparados manualmente | Um conjunto local observado com 4 utilizadores, 1 equipa, 3 associações, 3 projetos e 9 tarefas; nova instalação necessita de criar dados seguindo a secção 11. |
| Documentação técnica e testes | Atualizada nesta versão | Confirmar comandos num ambiente limpo, atualizar resultados da suite de integração e anexar evidências da demonstração. |
| Histórico Git e participação | Em utilização | Rever commits, branches e pull requests dos três elementos. |
| Declaração de IA | Incluída, carece de confirmação do grupo | Os três elementos devem validar ferramentas e contributos efetivamente utilizados. |

## 15. Roteiro de demonstração integrada

A demonstração deve percorrer um fluxo coerente de ponta a ponta:

1. Iniciar Docker Compose e confirmar PostgreSQL/RabbitMQ saudáveis.
2. Validar migrações e iniciar Prisma Studio, backend e frontend.
3. Registar ou autenticar dois utilizadores.
4. Criar uma equipa e adicionar o segundo utilizador pelo email registado.
5. Criar um projeto associado à equipa.
6. Criar, atribuir, atualizar e concluir tarefas.
7. Abrir o projeto com os dois utilizadores e demonstrar uma atualização WebSocket.
8. Mostrar a fila `project-manager.events` no RabbitMQ Management e explicar o processamento pelo Event Worker.
9. Executar o cliente independente num terminal separado; consultar projetos/tarefas e criar ou concluir uma tarefa através da API.
10. Executar testes unitários e de integração e apresentar os resultados reais.
11. Reiniciar os serviços necessários e confirmar que os dados persistidos continuam disponíveis.



## 17. Limitações e trabalho final de validação
- Não existe um seed automático completo; os dados de demonstração são criados manualmente pela interface/API ou pelo cliente CLI.
- O modo `--demo` do cliente independente cria uma nova tarefa e marca-a como concluída, pelo que deve ser executado apenas em dados de demonstração.
- Os testes unitários passaram no ambiente observado, mas a suite de integração precisa de uma execução final sem falhas depois de preparar `project_manager_test` e aplicar as migrações.
- A distribuição de tarefas do grupo foi igualmente dividida pelos próprios elementos do grupo.
- A declaração de ferramentas de IA foi revista pelo grupo para refletir apenas a utilização efetiva.

## 18. Referência ao enunciado

Este README foi organizado para responder aos requisitos do documento **LEI022 — Laboratório de Desenvolvimento de Software, Projeto Aplicado — Enunciado, ano letivo 2026/2027**: aplicação integrada e demonstrável localmente, interface, backend/API REST, persistência ORM, autenticação/autorização, validação/segurança, comunicação alternativa, comunicação assíncrona, API documentada para clientes externos, cliente independente, testes, documentação, colaboração Git e declaração de utilização de IA.

O desenvolvimento deste projeto permitiu aos elementos do grupo aplicar e consolidar os conhecimentos adquiridos ao longo do semestre, colocando em prática competências de programação, desenvolvimento Web, gestão de bases de dados e trabalho colaborativo. Foi também uma oportunidade de desenvolver soluções para problemas reais e aprofundar conhecimentos na área da Engenharia de Software.
