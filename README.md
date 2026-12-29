# Plataforma de Gestão de Projetos e Tarefas

**Unidade Curricular:** Laboratório de Desenvolvimento de Software  
**Ano letivo:** 2026/2027  
**Projeto:** Projeto Aplicado — desenvolvimento colaborativo de uma aplicação integrada  
**Tecnologias principais:** Node.js, Express, PostgreSQL, Prisma ORM, REST, JWT e React  
**Elementos do grupo:** Diogo Costa, Rodrigo Nogueira e Ricardo Kanhoca

---

## 1. Enquadramento e objetivo

O projeto consiste no desenvolvimento de uma plataforma Web para gestão de projetos. A aplicação permite o registo e a autenticação de utilizadores, bem como a criação e gestão de projetos, respeitando as permissões de cada utilizador.

A solução segue uma arquitetura cliente-servidor. O backend disponibiliza uma API REST desenvolvida com Node.js e Express, os dados são persistidos numa base de dados PostgreSQL através do Prisma ORM e a interface Web é desenvolvida em React.

O projeto encontra-se em desenvolvimento. Este README descreve as funcionalidades presentes na versão atual do código e identifica separadamente os componentes que ainda estão planeados.

### 1.1. Tipos de utilizador

A aplicação prevê dois papéis:

- **`USER`** — pode consultar e gerir os seus próprios projetos e os dados da sua conta.
- **`ADMIN`** — pode consultar todos os utilizadores e todos os projetos, além das operações permitidas a um utilizador normal.

A autorização é verificada no backend. O cliente não pode atribuir a si próprio um papel nem indicar o proprietário de um projeto para contornar as permissões.

## 2. Tecnologias utilizadas

| Tecnologia | Finalidade | Estado na versão atual |
|---|---|---|
| Node.js | Ambiente de execução JavaScript do backend | Implementado |
| Express | Framework HTTP e definição das rotas da API | Implementado |
| PostgreSQL | Sistema de gestão da base de dados | Implementado |
| Prisma ORM | Modelação e acesso à base de dados | Implementado |
| REST / HTTP / JSON | Comunicação principal entre clientes e backend | Implementado |
| React | Desenvolvimento da interface Web | Implementado |
| Vite | Ambiente de desenvolvimento e build do frontend | Implementado |
| JWT / `jsonwebtoken` | Emissão e validação de tokens de autenticação | Implementado |
| `bcryptjs` | Hash e verificação de passwords | Implementado |
| `express-rate-limit` | Limitação de tentativas de autenticação | Implementado no login |
| Postman | Testes manuais dos endpoints HTTP | Utilizado no desenvolvimento, segundo o registo da equipa |
| GraphQL, gRPC ou WebSockets | Comunicação alternativa à API REST | Por implementar |
| Mecanismo de comunicação assíncrona | Comunicação entre componentes/processos | Por implementar |

## 3. Arquitetura e organização do projeto

A aplicação está dividida em dois componentes principais:

- **Backend:** disponibiliza a API, aplica as regras de negócio, autentica e autoriza os pedidos e acede à base de dados.
- **Frontend:** disponibiliza a interface Web e comunica com o backend através de pedidos HTTP à API.

Estrutura principal:

```text
project-manager/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── scripts/
│   │   └── makeAdmin.js
│   ├── src/
│   │   ├── config/
│   │   │   ├── env.js
│   │   │   └── prisma.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── projectController.js
│   │   │   └── userController.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── projectRoutes.js
│   │   │   └── userRoutes.js
│   │   ├── services/
│   │   │   ├── authService.js
│   │   │   ├── projectService.js
│   │   │   └── userService.js
│   │   ├── utils/
│   │   │   └── validation.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── api.js
│   │   ├── session.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── package-lock.json
├── .gitignore
└── README.md
```

### 3.1. Responsabilidades do backend

| Componente | Responsabilidade |
|---|---|
| `src/server.js` | Inicia o servidor HTTP e define a porta de escuta. |
| `src/app.js` | Configura o Express, o CORS, o JSON, as rotas e o tratamento global de erros. |
| `src/config/env.js` | Carrega e valida as variáveis de ambiente obrigatórias. |
| `src/config/prisma.js` | Disponibiliza o cliente Prisma utilizado pelos serviços. |
| `src/routes/` | Associa os métodos e caminhos HTTP aos controllers e middleware. |
| `src/controllers/` | Valida os dados do pedido e constrói as respostas HTTP. |
| `src/services/` | Executa a lógica de acesso e alteração dos dados. |
| `src/middleware/auth.js` | Valida o token JWT e aplica regras de autorização. |
| `src/utils/validation.js` | Contém funções de validação reutilizadas pelos controllers. |
| `prisma/schema.prisma` | Define os modelos, campos, relações e restrições da base de dados. |
| `prisma/migrations/` | Guarda as migrações da estrutura da base de dados. |

O percurso de um pedido protegido é, de forma simplificada:

1. O cliente envia um pedido HTTP para a API.
2. O Express encaminha o pedido para a rota correspondente.
3. O middleware valida o token JWT e identifica o utilizador.
4. O controller valida os parâmetros e os dados recebidos.
5. O controller chama o service responsável pela operação.
6. O service utiliza o Prisma ORM para consultar ou alterar os dados no PostgreSQL.
7. O controller devolve a resposta HTTP ao cliente.

### 3.2. Responsabilidades do frontend

O frontend utiliza React e Vite. As páginas implementadas permitem criar uma conta, iniciar sessão e gerir projetos. Os pedidos à API estão centralizados em `src/api.js`, enquanto `src/session.js` trata da sessão no browser.

A interface inclui componentes reutilizáveis para campos de formulário, mensagens e apresentação de projetos. A aplicação apresenta estados de carregamento, sucesso e erro nas operações principais de projetos.

## 4. Modelo de dados e persistência

Na versão atual estão definidos dois modelos no Prisma: `User` e `Project`.

### 4.1. User

Representa uma pessoa registada na plataforma.

| Campo | Descrição |
|---|---|
| `id` | Identificador único, gerado automaticamente. |
| `name` | Nome do utilizador. |
| `email` | Email único do utilizador. |
| `username` | Nome de utilizador único. |
| `passwordHash` | Hash bcrypt da password; não é devolvido pela API. |
| `role` | Papel do utilizador: `USER` ou `ADMIN`; por omissão, `USER`. |

### 4.2. Project

Representa um projeto criado por um utilizador.

| Campo | Descrição |
|---|---|
| `id` | Identificador único, gerado automaticamente. |
| `name` | Nome do projeto. |
| `createdAt` | Data e hora de criação, preenchida automaticamente. |
| `ownerId` | Identificador do utilizador proprietário do projeto. |
| `owner` | Relação com o utilizador proprietário. |

Um utilizador pode ter vários projetos e cada projeto pertence a um único utilizador. A relação está configurada com eliminação em cascata: quando um utilizador é eliminado, os seus projetos também são eliminados.

### 4.3. Migrações

O histórico atual contém três migrações:

1. `init` — cria a tabela `User` e as restrições de unicidade de `email` e `username`.
2. `projects` — cria a tabela `Project`.
3. `auth` — acrescenta `passwordHash` e `role` a `User`, acrescenta `ownerId` a `Project` e cria a relação entre as tabelas.

**Atenção à migração `auth`:** os utilizadores criados antes desta migração ficam com um hash vazio e não conseguem iniciar sessão. Os projetos anteriores são eliminados pela própria migração porque ainda não tinham proprietário associado. Em bases de dados com dados importantes, deve existir uma cópia de segurança antes de aplicar esta migração.

## 5. Instalação e execução local

A execução local da interface, do backend e da base de dados é necessária para demonstrar a aplicação.

### 5.1. Pré-requisitos

- Node.js 22.12 ou superior.
- npm (incluído com Node.js).
- PostgreSQL em execução.
- Uma base de dados PostgreSQL chamada `project_manager`.

### 5.2. Configurar e executar o backend

Abrir um terminal na pasta `backend`:

```bash
cd backend
npm install
```

Criar um ficheiro `.env` com base no exemplo:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Editar `backend/.env` e preencher os valores:

```env
DATABASE_URL="postgresql://UTILIZADOR:PASSWORD@localhost:5432/project_manager?schema=public"
JWT_SECRET=COLOCAR_UMA_CHAVE_ALEATORIA_COM_PELO_MENOS_32_CARACTERES
CORS_ORIGIN="http://localhost:5173"
PORT=3000
```

Substituir `UTILIZADOR` e `PASSWORD` pelas credenciais locais do PostgreSQL. O `JWT_SECRET` deve ser um valor aleatório com pelo menos 32 caracteres. Pode ser gerado com:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Aplicar as migrações e gerar o cliente Prisma:

```bash
npx prisma migrate deploy
npx prisma generate
```

Iniciar o servidor:

```bash
npm start
```

Por omissão, a API fica disponível em `http://localhost:3000`.

### 5.3. Configurar e executar o frontend

Abrir outro terminal na pasta `frontend`:

```bash
cd frontend
npm install
```

O frontend utiliza `http://localhost:3000` como endereço da API por omissão. Para definir outro endereço, criar `frontend/.env` a partir do exemplo e configurar `VITE_API_URL`:

```env
VITE_API_URL=http://localhost:3000
```

Iniciar a interface:

```bash
npm run dev
```

A interface fica disponível em `http://localhost:5173`.

### 5.4. Criar uma conta de administrador

O registo normal cria utilizadores com o papel `USER`. Para promover uma conta já registada a administradora, executar na pasta `backend`:

```bash
npm run make-admin -- email@exemplo.pt
```

Substituir o endereço pelo email da conta que deve receber o papel `ADMIN`. Este comando altera o papel diretamente na base de dados; não deve ser disponibilizado a utilizadores comuns.

### 5.5. Configurações e segredos

Os ficheiros `.env` contêm credenciais e segredos e não devem ser adicionados ao Git. O repositório inclui ficheiros `.env.example` sem valores secretos reais. Cada elemento do grupo deve criar os seus próprios ficheiros `.env` localmente.

## 6. API REST

A API utiliza HTTP e JSON. Endereço base local: `http://localhost:3000`.

### 6.1. Endpoints disponíveis

| Método | Endpoint | Operação | Acesso |
|---|---|---|---|
| `POST` | `/users` | Registar um utilizador | Público |
| `POST` | `/auth/login` | Iniciar sessão e obter um token JWT | Público |
| `GET` | `/users` | Consultar todos os utilizadores | `ADMIN` |
| `GET` | `/users/:id` | Consultar um utilizador | Próprio utilizador ou `ADMIN` |
| `PUT` | `/users/:id` | Atualizar nome, email e/ou username | Próprio utilizador ou `ADMIN` |
| `DELETE` | `/users/:id` | Eliminar um utilizador | Próprio utilizador ou `ADMIN` |
| `GET` | `/projects` | Consultar projetos | Utilizador autenticado; `ADMIN` consulta todos |
| `GET` | `/projects/:id` | Consultar um projeto | Proprietário ou `ADMIN` |
| `POST` | `/projects` | Criar um projeto | Utilizador autenticado |
| `PUT` | `/projects/:id` | Alterar o nome de um projeto | Proprietário ou `ADMIN` |
| `DELETE` | `/projects/:id` | Eliminar um projeto | Proprietário ou `ADMIN` |

As rotas de projetos exigem autenticação. Para utilizadores com papel `USER`, as consultas e alterações ficam limitadas aos projetos de que são proprietários. O papel `ADMIN` permite consultar e gerir todos os projetos.

### 6.2. Registo de utilizador

Pedido:

```http
POST /users
Content-Type: application/json
```

Corpo JSON:

```json
{
  "name": "João Silva",
  "email": "joao@example.com",
  "username": "joaosilva",
  "password": "password123"
}
```

Quando os dados são válidos, a API cria o utilizador e responde com o código `201 Created`. A password é guardada como hash e não é devolvida na resposta.

### 6.3. Iniciar sessão

Pedido:

```http
POST /auth/login
Content-Type: application/json
```

Corpo JSON:

```json
{
  "email": "joao@example.com",
  "password": "password123"
}
```

Em caso de sucesso, a resposta inclui o token JWT e os dados públicos do utilizador. O token tem validade de uma hora.

### 6.4. Utilizar o token

Os endpoints protegidos recebem o token no cabeçalho `Authorization`, usando o esquema Bearer:

```http
Authorization: Bearer <token>
```

Exemplo de criação de um projeto:

```http
POST /projects
Authorization: Bearer <token>
Content-Type: application/json
```

Corpo JSON:

```json
{
  "name": "Website da empresa"
}
```

O proprietário do projeto é obtido a partir do utilizador autenticado; não deve ser enviado pelo cliente.

### 6.5. Códigos e formato de erro

| Código | Significado |
|---|---|
| `200` | Pedido realizado com sucesso |
| `201` | Recurso criado |
| `400` | Dados ou identificador inválido |
| `401` | Autenticação em falta, token inválido/expirado ou credenciais inválidas |
| `403` | Utilizador autenticado sem permissão para a operação |
| `404` | Rota ou recurso não encontrado; também utilizado para não revelar projetos de outros utilizadores |
| `409` | Email ou username já registado |
| `429` | Limite de tentativas de login atingido |
| `500` | Erro interno do servidor |

As respostas de erro da API usam o formato JSON:

```json
{
  "error": "Descrição do erro."
}
```

## 7. Validação e segurança

A validação é realizada no backend, independentemente das validações presentes na interface.

### 7.1. Validações existentes

- Nome de utilizador: obrigatório, até 100 caracteres.
- Nome de projeto: obrigatório, até 100 caracteres.
- Username: obrigatório, até 50 caracteres.
- Email: formato validado e até 254 caracteres.
- Password: entre 8 e 72 bytes, de acordo com o limite utilizado pelo bcrypt.
- Identificadores: números inteiros positivos dentro do limite do tipo `Int` do PostgreSQL.
- Email e username: têm de ser únicos.

### 7.2. Medidas de segurança existentes

| Risco | Medida implementada |
|---|---|
| Exposição de passwords | As passwords são guardadas com hash bcrypt; o hash não é incluído nas respostas da API. |
| Acesso a endpoints protegidos | Middleware valida o token JWT no backend. |
| Token falsificado ou expirado | JWT assinado com HS256, verificado com o algoritmo permitido e com validade de uma hora. |
| Acesso a projetos de outros utilizadores | As consultas e operações de projeto são limitadas pelo proprietário; o acesso indevido não revela o projeto. |
| Cliente tentar escolher o próprio papel ou proprietário | O papel e o proprietário são determinados no backend e não aceites como autoridade a partir do pedido do cliente. |
| Tentativas repetidas de login | Limite de 10 tentativas falhadas por endereço IP em 15 minutos. |
| Exposição de segredos | Variáveis de ambiente e ficheiros `.env` ignorados pelo Git. |
| Mensagens de erro com detalhes internos | O tratamento global não devolve detalhes internos do servidor ao cliente. |

**Limitação conhecida:** o token de sessão é guardado no `localStorage` do browser. Esta opção é simples, mas um script malicioso executado na origem da aplicação poderia aceder ao token caso existisse uma vulnerabilidade XSS.

## 8. Funcionalidades por desenvolver

As funcionalidades seguintes fazem parte do âmbito previsto, mas não estão presentes na versão atual do código analisado.

### 8.1. Gestão de equipas (`Teams`)

- Criar, consultar, atualizar e eliminar equipas.
- Associar utilizadores às equipas.

### 8.2. Gestão de tarefas (`Tasks`)

- Criar e gerir tarefas associadas a projetos.
- Definir título, descrição, estado, prioridade, data e utilizador responsável.
- Considerar estados como `TODO`, `IN_PROGRESS` e `DONE`.

### 8.3. Comentários (`Comments`)

- Associar comentários a tarefas e ao utilizador que os criou.

### 8.4. Comunicação alternativa e assíncrona

- Implementar e demonstrar pelo menos uma técnica de comunicação alternativa abordada na unidade curricular, como GraphQL, gRPC ou WebSockets.
- Implementar e demonstrar pelo menos uma alternativa de comunicação assíncrona.
- Integrar estas técnicas num cenário funcional da aplicação, em vez de as apresentar como demonstrações isoladas.

### 8.5. Programa cliente independente

- Desenvolver um programa autónomo, executado separadamente da interface Web.
- Consumir a API documentada.
- Demonstrar pelo menos uma consulta e uma operação que altere ou provoque uma ação no sistema.
- Tratar erros e indisponibilidade e respeitar a autenticação e autorização.

### 8.6. Documentação da API

- Completar o contrato da API para clientes externos, incluindo endpoints/operações, parâmetros, formatos, respostas, erros e autenticação.
- Avaliar a utilização de OpenAPI/Swagger para documentar a API.

## 9. Testes e qualidade

Os testes manuais dos endpoints HTTP têm sido realizados durante o desenvolvimento com ferramentas como o Postman, de acordo com a documentação de trabalho da equipa.

Na versão atual do repositório não está configurada uma suite de testes automatizados: o script `test` do `backend/package.json` é ainda um marcador provisório. É necessário desenvolver e documentar testes que cubram, pelo menos:

- Registo com dados válidos e inválidos.
- Tentativas de registo com email ou username duplicado.
- Login com credenciais válidas e inválidas.
- Pedidos protegidos sem token, com token inválido e com token expirado.
- Acesso de `USER` a dados próprios e tentativas de acesso a dados de outros utilizadores.
- Operações de `ADMIN` sobre utilizadores e projetos.
- Criação, consulta, atualização e eliminação de projetos.
- Identificadores inválidos e recursos inexistentes.
- Fluxo de utilização do programa cliente independente, quando este for desenvolvido.

Os passos para executar os testes e as respetivas evidências devem ser acrescentados a esta documentação quando estiverem disponíveis.

## 10. Utilização de ferramentas de Inteligência Artificial

A utilização de ferramentas de Inteligência Artificial deve ser declarada de acordo com o enunciado da unidade curricular. A declaração final do grupo deverá identificar as ferramentas efetivamente utilizadas, a finalidade e os contributos relevantes para o desenvolvimento.

De acordo com a documentação de trabalho da equipa, o Claude foi utilizado como apoio à implementação da persistência de projetos, da autenticação e autorização e do frontend. O ChatGPT foi utilizado como apoio à compreensão de conceitos, análise de dúvidas e revisão/estruturação desta documentação. Antes da entrega, o grupo deve confirmar que esta descrição corresponde à utilização efetiva de cada ferramenta e acrescentar outros contributos relevantes, caso existam.

## 11. Elementos do grupo e colaboração

- Diogo Costa
- Rodrigo Nogueira
- Ricardo Kanhoca

O projeto é desenvolvido num repositório Git partilhado. O histórico de commits deve permitir acompanhar a evolução da aplicação e a participação dos elementos. A distribuição concreta das tarefas e responsabilidades deve ser atualizada pelo grupo à medida que o desenvolvimento avança.

## 12. Estado atual e próximos passos

Na versão documentada neste README estão implementados:

- Backend com Node.js e Express.
- Persistência PostgreSQL através do Prisma ORM.
- Modelos `User` e `Project`, com migrações.
- Registo e login com password hash e JWT.
- Autorização por papéis `USER` e `ADMIN` e controlo de propriedade dos projetos.
- Operações CRUD de utilizadores e projetos, sujeitas às permissões definidas.
- Interface React para registo, login e gestão de projetos.
- Configuração por variáveis de ambiente e ficheiros `.env.example`.

As próximas etapas prioritárias são implementar os recursos de equipas e tarefas, a comunicação alternativa e assíncrona exigida, o programa cliente independente, os testes automatizados e a documentação técnica completa para instalação e utilização por terceiros.
