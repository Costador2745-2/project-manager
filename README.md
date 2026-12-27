# Projeto — Plataforma de Gestão de Projetos e Tarefas

**Unidade Curricular:** Laboratório de Desenvolvimento de Software  
**Ano letivo:** 2026/2027  
**Tecnologias:** Node.js, Express, PostgreSQL, Prisma ORM, REST e React (planeado)
**Estudantes:** Diogo Costa, Rodrigo Nogueira, Ricardo Kanhoca
---

## 1. Introdução

O objetivo deste projeto é desenvolver uma aplicação de gestão de projetos e tarefas que permita organizar utilizadores, equipas, projetos e respetivas tarefas.

A aplicação pretende disponibilizar uma API REST para permitir a criação, consulta, atualização e eliminação dos diferentes recursos.

O backend utiliza Node.js e Express, enquanto a persistência dos dados é assegurada através de uma base de dados PostgreSQL, com recurso ao Prisma ORM.

Numa fase posterior, pretende-se desenvolver uma interface frontend com React e implementar mecanismos de autenticação, autorização e diferentes formas de comunicação entre os componentes da aplicação.

O projeto será desenvolvido progressivamente, começando pela implementação da estrutura do backend e das operações CRUD fundamentais.

## 2. Tecnologias utilizadas

As principais tecnologias utilizadas ou previstas para o projeto são:

| Tecnologia | Finalidade | Estado |
|---|---|---|
| Node.js | Ambiente de execução JavaScript | Implementado |
| Express | Framework para desenvolvimento da API | Implementado |
| PostgreSQL | Sistema de gestão da base de dados | Configurado |
| Prisma ORM | Comunicação entre a aplicação e a base de dados | Implementado |
| REST | Interface de comunicação HTTP | Em desenvolvimento |
| Postman | Testes dos endpoints HTTP | Utilizado |
| React | Desenvolvimento da interface frontend | Por implementar |
| GraphQL ou WebSockets | Interface ou técnica alternativa de comunicação | Por implementar |
| JWT | Autenticação dos utilizadores | Por implementar |
| bcrypt | Hash e verificação de passwords | Por implementar |

## 3. Estrutura da implementação

O backend está organizado da seguinte forma:

```text
backend/
├── src/
│   ├── config/
│   │   └── prisma.js
│   ├── controllers/
│   │   └── userController.js
│   ├── routes/
│   │   └── userRoutes.js
│   ├── services/
│   │   └── userService.js
│   ├── app.js
│   └── server.js
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── .env
├── package.json
└── package-lock.json
```

### 3.1. Organização do backend

O backend utiliza uma arquitetura dividida em diferentes responsabilidades:

| Componente | Responsabilidade |
|---|---|
| `src/server.js` | Inicialização do servidor Express |
| `src/app.js` | Configuração da aplicação e registo das rotas e middleware |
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

Atualmente, encontra-se implementado o modelo `User`.

**User**

Representa os utilizadores registados na aplicação e possui os seguintes campos:

- `id`: identificador único, gerado automaticamente.
- `name`: nome do utilizador.
- `email`: endereço de email, com restrição de unicidade.
- `username`: nome de utilizador, com restrição de unicidade.

O modelo utiliza o Prisma ORM para definir a estrutura da tabela e gerir as operações sobre os registos.

### 3.3. Persistência dos dados

A aplicação utiliza PostgreSQL como sistema de gestão da base de dados.

A comunicação entre o backend e a base de dados é realizada através do Prisma ORM.

Foi criada a base de dados `project_manager` e aplicada a primeira migração, responsável pela criação da tabela `User`.

A utilização de migrações permite controlar as alterações efetuadas à estrutura da base de dados ao longo do desenvolvimento.

## 4. Instalação e execução

### 4.1. Requisitos

Para executar o projeto são necessários:

- Node.js.
- npm.
- PostgreSQL.
- Postman ou outra ferramenta para realizar pedidos HTTP.

### 4.2. Instalação das dependências

Na pasta `backend`, executar:

```bash
npm install
```

### 4.3. Configuração da base de dados

É necessário ter uma instância PostgreSQL em execução e criar uma base de dados com o nome:

```text
project_manager
```

Na pasta `backend`, criar um ficheiro `.env` com a variável de ambiente necessária:

```env
DATABASE_URL="postgresql://UTILIZADOR:PASSWORD@localhost:5432/project_manager?schema=public"
```

Substituir `UTILIZADOR` e `PASSWORD` pelas credenciais configuradas no PostgreSQL.

O ficheiro `.env` contém informação sensível e não deve ser enviado para o repositório GitHub.

### 4.4. Aplicação das migrações

Para aplicar as migrações existentes à base de dados, executar na pasta `backend`:

```bash
npx prisma migrate dev
```

Para gerar o cliente Prisma:

```bash
npx prisma generate
```

### 4.5. Executar o servidor

Na pasta `backend`, executar:

```bash
node src/server.js
```

O servidor ficará disponível em:

```text
http://localhost:3000
```

## 5. API REST

A API REST permite realizar operações CRUD sobre os recursos da aplicação.

Atualmente, encontra-se implementada a gestão de utilizadores.

### 5.1. Gestão de Users

| Método | Endpoint | Operação |
|---|---|---|
| GET | `/users` | Consultar todos os utilizadores |
| GET | `/users/:id` | Consultar um utilizador através do ID |
| POST | `/users` | Criar um utilizador |
| PUT | `/users/:id` | Atualizar um utilizador |
| DELETE | `/users/:id` | Eliminar um utilizador |

As operações utilizam o Prisma ORM para consultar e modificar os registos armazenados na base de dados PostgreSQL.

### 5.2. Exemplo de criação de utilizador

Pedido:

```http
POST http://localhost:3000/users
```

Corpo do pedido:

```json
{
  "name": "João Silva",
  "email": "joao@example.com",
  "username": "joaosilva"
}
```

Quando os dados são válidos, o servidor cria o utilizador na base de dados e devolve uma resposta HTTP 201.

### 5.3. Exemplo de consulta de utilizadores

Pedido:

```http
GET http://localhost:3000/users
```

O servidor devolve a lista dos utilizadores registados na base de dados.

### 5.4. Exemplo de atualização de utilizador

Pedido:

```http
PUT http://localhost:3000/users/1
```

Corpo do pedido:

```json
{
  "name": "João Silva Atualizado"
}
```

O servidor identifica o utilizador através do ID e atualiza os dados enviados.

### 5.5. Exemplo de eliminação de utilizador

Pedido:

```http
DELETE http://localhost:3000/users/1
```

O servidor elimina o utilizador identificado pelo ID e devolve a informação do registo eliminado.

## 6. Validação e tratamento de erros

Foram implementadas validações no backend para impedir a introdução de dados inválidos.

Entre as validações atualmente implementadas encontram-se:

- O nome do utilizador é obrigatório.
- O email tem de ser uma string e conter `@`.
- O username é obrigatório.
- Os identificadores têm de ser inteiros positivos.
- A existência do utilizador é verificada antes de responder às operações de consulta, atualização e eliminação.
- O email e o username não podem estar duplicados, devido às restrições de unicidade da base de dados.

Também são tratados erros provenientes do Prisma, incluindo:

- `P2002`: violação de uma restrição de unicidade.
- `P2025`: registo que não foi encontrado.

### 6.1. Códigos HTTP

A API utiliza códigos HTTP para identificar os resultados dos pedidos:

| Código | Significado |
|---|---|
| 200 | Pedido realizado com sucesso |
| 201 | Recurso criado |
| 400 | Dados ou identificador inválido |
| 404 | Recurso não encontrado |
| 409 | Conflito por duplicação |
| 500 | Erro interno do servidor |

## 7. Funcionalidades por implementar

O projeto encontra-se em desenvolvimento. As seguintes funcionalidades fazem parte dos próximos objetivos.

### 7.1. Gestão de Projects

Será criado um modelo `Project`, permitindo:

- Criar projetos.
- Consultar todos os projetos.
- Consultar um projeto específico.
- Atualizar projetos.
- Eliminar projetos.
- Associar projetos aos respetivos utilizadores ou equipas.

As operações serão persistidas na base de dados PostgreSQL através do Prisma ORM.

### 7.2. Gestão de Teams

Será implementada a gestão de equipas, permitindo:

- Criar equipas.
- Consultar equipas.
- Atualizar informação das equipas.
- Eliminar equipas.
- Associar utilizadores às equipas.

### 7.3. Gestão de Tasks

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

### 7.4. Gestão de Comments

Será implementada a possibilidade de adicionar comentários às tarefas.

Os comentários deverão estar associados à tarefa correspondente e ao utilizador que os criou.

### 7.5. Autenticação e autorização

Será implementado um sistema de autenticação para permitir identificar os utilizadores da aplicação.

Entre as funcionalidades previstas encontram-se:

- Registo de utilizadores.
- Login.
- Hash de passwords através de bcrypt.
- Autenticação através de JWT.
- Proteção dos endpoints.
- Controlo de permissões dos utilizadores.
- Verificação de propriedade dos projetos e tarefas.

### 7.6. Comunicação alternativa e assíncrona

Para além da API REST, será implementada pelo menos uma técnica alternativa de comunicação, como GraphQL ou WebSockets.

Será também implementado um mecanismo de comunicação assíncrona para suportar funcionalidades como notificações ou processamento de operações em segundo plano.

Estas funcionalidades serão integradas de acordo com os requisitos da unidade curricular.

### 7.7. Frontend

Será desenvolvida uma interface gráfica com React para permitir aos utilizadores interagir com a plataforma.

A interface deverá permitir:

- Registar e autenticar utilizadores.
- Consultar projetos.
- Criar e gerir projetos.
- Consultar e atualizar tarefas.
- Gerir equipas.
- Adicionar comentários.
- Visualizar estados e prioridades das tarefas.

### 7.8. Cliente independente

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

## 9. Documentação e configuração

Ainda será necessário completar a documentação técnica do projeto.

Entre os elementos previstos encontram-se:

- Documentação dos endpoints da API.
- Configuração de variáveis de ambiente.
- Criação de um ficheiro `.env.example`.
- Atualização do `.gitignore`.
- Documentação das instruções de instalação e execução.
- Documentação do modelo de dados e das relações.
- Organização dos scripts de execução no `package.json`.

## 10. Utilização de Inteligência Artificial

A utilização tem como finalidade esclarecer conceitos relacionados com Node.js, Express, APIs REST, PostgreSQL, Prisma ORM, arquitetura backend e desenvolvimento do README.md.

A ferramenta é também utilizada como apoio à análise de erros, compreensão do código, preparação da documentação e consolidação dos conhecimentos técnicos.

## 11. Conclusão

O projeto tem como objetivo desenvolver uma plataforma de gestão de projetos e tarefas, recorrendo a uma arquitetura cliente-servidor e a uma API REST.

Até ao momento, foi criada a estrutura inicial do backend com Node.js e Express, configurada a ligação a uma base de dados PostgreSQL através do Prisma ORM e implementado o CRUD de utilizadores.

Foi também organizada a aplicação segundo uma separação de responsabilidades entre Routes, Controllers e Services.

As próximas etapas passam pela implementação da gestão de projetos, equipas e tarefas, seguida dos mecanismos de autenticação, autorização, comunicação alternativa e assíncrona, frontend e testes.

O desenvolvimento progressivo da aplicação permitirá consolidar conhecimentos sobre arquitetura backend, bases de dados relacionais, APIs, persistência de dados e boas práticas de desenvolvimento de software.