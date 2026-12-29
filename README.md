# Projeto — Plataforma de Gestão de Projetos e Tarefas

**Unidade Curricular:** Laboratório de Desenvolvimento de Software  
**Ano letivo:** 2026/2027  
**Tecnologias:** Node.js, Express, PostgreSQL, Prisma ORM, REST e React
**Estudantes:** Diogo Costa, Rodrigo Nogueira, Ricardo Kanhoca
---

## 1. Introdução

O objetivo deste projeto é desenvolver uma aplicação de gestão de projetos e tarefas que permita organizar utilizadores, equipas, projetos e respetivas tarefas.

A aplicação pretende disponibilizar uma API REST para permitir a criação, consulta, atualização e eliminação dos diferentes recursos.

O backend utiliza Node.js e Express, enquanto a persistência dos dados é assegurada através de uma base de dados PostgreSQL, com recurso ao Prisma ORM.

A interface Web foi desenvolvida em React e comunica com o backend apenas através da API. A autenticação e a autorização ainda não estão implementadas.

O projeto será desenvolvido progressivamente, começando pela implementação da estrutura do backend e das operações CRUD fundamentais.

## 2. Tecnologias utilizadas

As principais tecnologias utilizadas ou previstas para o projeto são:

| Tecnologia | Finalidade | Estado |
|---|---|---|
| Node.js | Ambiente de execução JavaScript | Implementado |
| Express | Framework para desenvolvimento da API | Implementado |
| PostgreSQL | Sistema de gestão da base de dados | Implementado |
| Prisma ORM | Comunicação entre a aplicação e a base de dados | Implementado |
| REST | Interface de comunicação HTTP | Implementado |
| Postman | Testes dos endpoints HTTP | Utilizado |
| React (Vite) | Desenvolvimento da interface frontend | Implementado |
| GraphQL ou WebSockets | Interface ou técnica alternativa de comunicação | Por implementar |
| JWT | Autenticação dos utilizadores | Por implementar |
| bcrypt | Hash e verificação de passwords | Por implementar |

## 3. Estrutura da implementação

```text
backend/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── config/        (env.js, prisma.js)
│   ├── controllers/   (project, user)
│   ├── routes/        (project, user)
│   ├── services/      (project, user)
│   ├── utils/         (validation.js)
│   ├── app.js
│   └── server.js
└── .env.example

frontend/
├── src/
│   ├── components/    (Field, Message, ProjectItem)
│   ├── pages/         (ProjectsPage)
│   ├── api.js         (pedidos à API)
│   ├── App.jsx
│   └── main.jsx
└── .env.example
```

### 3.1. Organização do backend

O backend utiliza uma arquitetura dividida em diferentes responsabilidades:

| Componente | Responsabilidade |
|---|---|
| `src/server.js` | Inicialização do servidor Express |
| `src/app.js` | Configuração da aplicação e registo das rotas e middleware |
| `src/config/env.js` | Leitura e verificação das variáveis de ambiente |
| `src/config/prisma.js` | Inicialização e exportação do cliente Prisma |
| `src/routes/` | Definição dos endpoints da API |
| `src/controllers/` | Receção dos pedidos HTTP, validação e respostas |
| `src/services/` | Implementação da lógica de acesso aos dados |
| `prisma/schema.prisma` | Definição dos modelos da base de dados |
| `prisma/migrations/` | Histórico das migrações da base de dados |

Esta separação permite organizar o código e evitar que toda a lógica da aplicação fique concentrada num único ficheiro.

O percurso de um pedido é o seguinte:

1. O cliente envia um pedido HTTP.
2. O Express encaminha o pedido para a rota correspondente.
3. A rota chama o Controller responsável.
4. O Controller valida os dados recebidos.
5. O Controller chama o Service.
6. O Service utiliza o Prisma para comunicar com o PostgreSQL.
7. O resultado regressa ao Controller, que envia a resposta HTTP ao cliente.

### 3.2. Modelo de dados

**User**

- `id`: identificador único, gerado automaticamente.
- `name`: nome do utilizador.
- `email`: endereço de email, com restrição de unicidade.
- `username`: nome de utilizador, com restrição de unicidade.

**Project**

- `id`: identificador único, gerado automaticamente.
- `name`: nome do projeto.
- `createdAt`: data de criação.

### 3.3. Persistência dos dados

A aplicação utiliza PostgreSQL como sistema de gestão da base de dados.

A comunicação entre o backend e a base de dados é realizada através do Prisma ORM.

Existem duas migrações:

- `init`: cria a tabela `User`.
- `projects`: cria a tabela `Project`.

A utilização de migrações permite controlar as alterações efetuadas à estrutura da base de dados ao longo do desenvolvimento.

## 4. Instalação e execução

### 4.1. Requisitos

- Node.js 22.12 ou superior.
- PostgreSQL, com uma base de dados chamada `project_manager`.

### 4.2. Backend

Na pasta `backend`:

```bash
npm install
```

Criar o ficheiro `.env` a partir de `.env.example` e preencher `DATABASE_URL`. O `.env` contém informação sensível e não deve ser enviado para o GitHub.

```bash
npx prisma migrate deploy
npx prisma generate
npm start
```

O servidor fica disponível em `http://localhost:3000`.

### 4.3. Frontend

Noutro terminal, na pasta `frontend`:

```bash
npm install
npm run dev
```

A interface fica disponível em `http://localhost:5173`. Só é necessário criar um `.env` (a partir de `.env.example`) se a API estiver noutro endereço.

## 5. API REST

Endereço base: `http://localhost:3000`. Os pedidos e as respostas são em JSON.

| Método | Endpoint | Operação |
|---|---|---|
| GET | `/users` | Consultar todos os utilizadores |
| GET | `/users/:id` | Consultar um utilizador |
| POST | `/users` | Criar um utilizador |
| PUT | `/users/:id` | Atualizar um utilizador |
| DELETE | `/users/:id` | Eliminar um utilizador |
| GET | `/projects` | Consultar todos os projetos |
| GET | `/projects/:id` | Consultar um projeto |
| POST | `/projects` | Criar um projeto |
| PUT | `/projects/:id` | Atualizar um projeto |
| DELETE | `/projects/:id` | Eliminar um projeto |

### 5.1. Exemplo de utilização

```http
POST /projects
Content-Type: application/json

{ "name": "Website da empresa" }
```

Em caso de erro, a resposta tem sempre o formato `{ "error": "mensagem" }`.

## 6. Validação e tratamento de erros

### 6.1. Validação

O backend valida sempre os dados, mesmo que o frontend já os tenha validado:

- Nome do utilizador e do projeto: obrigatório, até 100 caracteres.
- Username: obrigatório, até 50 caracteres.
- Email: formato válido.
- Identificadores: números inteiros positivos.

### 6.2. Códigos HTTP

| Código | Significado |
|---|---|
| 200 | Pedido realizado com sucesso |
| 201 | Recurso criado |
| 400 | Dados ou identificador inválido |
| 404 | Recurso não encontrado |
| 409 | Email ou username já registado |
| 500 | Erro interno do servidor |

## 7. Funcionalidades por implementar

O projeto encontra-se em desenvolvimento. As seguintes funcionalidades fazem parte dos próximos objetivos.

### 7.1. Gestão de Teams

Será implementada a gestão de equipas, permitindo:

- Criar equipas.
- Consultar equipas.
- Atualizar informação das equipas.
- Eliminar equipas.
- Associar utilizadores às equipas.

### 7.2. Gestão de Tasks

Será implementado um sistema de gestão de tarefas associado aos projetos.

Cada tarefa deverá permitir armazenar informação como:

- Identificador.
- Título.
- Descrição.
- Estado.
- Prioridade.
- Data de criação.
- Projeto associado.
- Utilizador responsável.

Os estados previstos incluem:

- `TODO`
- `IN_PROGRESS`
- `DONE`

### 7.3. Gestão de Comments

Será implementada a possibilidade de adicionar comentários às tarefas.

Os comentários deverão estar associados à tarefa correspondente e ao utilizador que os criou.

### 7.4. Autenticação e autorização

- Registo de utilizadores e login.
- Hash de passwords através de bcrypt.
- Autenticação através de JWT.
- Controlo de permissões e verificação de propriedade dos projetos.

### 7.5. Comunicação alternativa e assíncrona

Para além da API REST, será implementada pelo menos uma técnica alternativa de comunicação, como GraphQL ou WebSockets.

Será também implementado um mecanismo de comunicação assíncrona para suportar funcionalidades como notificações ou processamento de operações em segundo plano.

Estas funcionalidades serão integradas de acordo com os requisitos da unidade curricular.

### 7.6. Cliente independente

Será desenvolvido um programa cliente independente da aplicação Web, que consome a API através de pedidos HTTP.

Este cliente deverá demonstrar operações de consulta e alteração de dados, respeitando os mecanismos de autenticação e autorização implementados.

## 8. Testes e qualidade

Atualmente, foram utilizados pedidos HTTP através do Postman para testar as operações CRUD de utilizadores.

Ainda será necessário desenvolver uma estratégia de testes mais completa.

Os próximos testes deverão incluir:

- Criação de utilizadores com dados válidos.
- Tentativas de criação com dados inválidos.
- Tentativas de criação com email ou username duplicado.
- Consulta de utilizadores existentes e inexistentes.
- Atualização de utilizadores.
- Eliminação de utilizadores.
- Identificadores inválidos.
- Testes de autenticação.
- Testes de autorização.
- Tentativas de acesso a recursos sem permissões.
- Testes de integração entre os diferentes componentes.

## 9. Utilização de Inteligência Artificial

A utilização tem como finalidade esclarecer conceitos relacionados com Node.js, Express, APIs REST, PostgreSQL, Prisma ORM, arquitetura backend e desenvolvimento do README.md.

A ferramenta é também utilizada como apoio à análise de erros, compreensão do código, preparação da documentação e consolidação dos conhecimentos técnicos.

## 10. Conclusão

O projeto tem como objetivo desenvolver uma plataforma de gestão de projetos e tarefas, recorrendo a uma arquitetura cliente-servidor e a uma API REST.

Até ao momento, foi criada a estrutura inicial do backend com Node.js e Express, configurada a ligação a uma base de dados PostgreSQL através do Prisma ORM e implementado o CRUD de utilizadores e de projetos, com uma interface em React.

Foi também organizada a aplicação segundo uma separação de responsabilidades entre Routes, Controllers e Services.

As próximas etapas passam pela gestão de equipas e tarefas, autenticação e autorização, comunicação alternativa e assíncrona, cliente independente e testes automáticos.

O desenvolvimento progressivo da aplicação permitirá consolidar conhecimentos sobre arquitetura backend, bases de dados relacionais, APIs, persistência de dados e boas práticas de desenvolvimento de software.
