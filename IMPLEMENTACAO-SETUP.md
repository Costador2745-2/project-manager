# Implementação: equipas, tarefas, eventos e cliente independente

Este pacote contém alterações de código baseadas na versão `project-manager-main` enviada no ZIP. Não substitui o repositório Git nem inclui `.git`, ficheiros `.env`, README ou `package-lock.json`.

## 1. Preparar o repositório partilhado

Depois de integrar o Pull Request anterior do README (se ainda estiver aberto), atualiza a `main` no teu clone:

```powershell
git status
git switch main
git pull --ff-only origin main
git switch -c feature/teams-tasks-realtime-client
```

Confirma que `git status` indica uma working tree limpa antes de aplicar o pacote.

## 2. Aplicar os ficheiros

Extrai o conteúdo de `project-manager-implementation-overlay.zip` diretamente para a raiz do clone, por exemplo:

`C:\Users\aea\Documents\GitHub\project-manager`

Aceita substituir os ficheiros com o mesmo caminho. O pacote não contém `.git`, `.env`, `README.md` nem `package-lock.json`, pelo que esses elementos são preservados.

## 3. Instalar dependências e preparar os serviços

Na raiz do projeto, se ainda não tens PostgreSQL a correr na porta 5432, inicia PostgreSQL e RabbitMQ:

```powershell
docker compose up -d
```

Se já tens uma instância PostgreSQL na porta 5432, inicia apenas o RabbitMQ e mantém o teu `DATABASE_URL` atual:

```powershell
docker compose up -d rabbitmq
```

Na pasta `backend`, instala as dependências. Isto também atualiza o `package-lock.json` para incluir `amqplib` e `ws`:

```powershell
cd backend
npm install
```

Se ainda não tens `backend/.env`, cria-o copiando `.env.example`. Não substituas um `.env` existente sem preservar os teus valores. Define `DATABASE_URL`, gera um `JWT_SECRET` aleatório com pelo menos 32 caracteres e mantém `AMQP_URL` de acordo com o `compose.yaml` local.

Para gerar um segredo JWT no PowerShell:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Aplica a migração de equipas e tarefas e gera o Prisma Client:

```powershell
npx prisma migrate dev
npx prisma generate
```

Inicia a API:

```powershell
npm run dev
```

A API fica em `http://localhost:3000`; o WebSocket autenticado fica em `ws://localhost:3000/ws`. O backend tenta ligar-se ao RabbitMQ e volta a tentar automaticamente se o broker ainda não estiver pronto.

## 4. Iniciar o frontend

Noutro terminal:

```powershell
cd frontend
npm install
```

Confirma que `frontend/.env` existe. Se necessário, cria-o a partir de `.env.example`, com `VITE_API_URL` e `VITE_WS_URL` corretos.

```powershell
npm run dev
```

Abre `http://localhost:5173`.

## 5. Fluxo funcional para demonstração

1. Regista dois utilizadores na interface.
2. Inicia sessão com o primeiro utilizador e abre **Equipas**.
3. Cria uma equipa e adiciona o segundo utilizador pelo email que registou.
4. Em **Projetos**, cria um projeto e associa-o à equipa.
5. Abre **Tarefas** nesse projeto e cria uma tarefa; altera o estado para `Em curso` ou `Concluída`.
6. Abre a mesma página de tarefas com a sessão do segundo utilizador. Com RabbitMQ ativo, as alterações são publicadas na fila `project-manager.events`, consumidas pelo worker e enviadas por WebSocket aos membros da equipa ligados.

RabbitMQ Management: `http://localhost:15672` (credenciais locais de desenvolvimento: `project_manager` / `project_manager_dev`). Não reutilizes estas credenciais em produção.

## 6. Cliente independente

Noutro terminal, executa o cliente CLI como processo autónomo:

```powershell
cd client
node index.js
```

Autentica-te com um utilizador registado. O menu permite consultar projetos, equipas e tarefas, criar tarefas e atualizar o estado de uma tarefa. O cliente comunica exclusivamente com a API HTTP; não acede diretamente ao PostgreSQL nem importa código interno do frontend.

## 7. Testes automatizados

Os testes unitários não precisam de uma base de dados:

```powershell
cd backend
npm run test:unit
```

Para os testes de integração, utiliza exclusivamente uma base de dados com `test` no nome. O `compose.yaml` cria `project_manager_test` na primeira inicialização de um volume PostgreSQL novo. Se já tinhas o volume antes de adicionares o script de inicialização, cria a base de dados manualmente (uma única vez):

```powershell
docker compose exec postgres psql -U project_manager -d postgres -c "CREATE DATABASE project_manager_test;"
```

Copia `backend/.env.test.example` para `backend/.env.test`. O exemplo aponta para `project_manager_test` e configura também `TEST_AMQP_URL` para testar RabbitMQ/WebSocket. Se não quiseres executar o teste de eventos, remove essa variável do `.env.test`; nesse caso o fluxo WebSocket será omitido. Depois executa:

```powershell
cd backend
npm run db:migrate:test
npm test
```

A suite de integração elimina os registos da base de dados de teste antes e depois de executar. A verificação no script recusa uma URL cujo nome não contenha `test`; nunca configures `TEST_DATABASE_URL` para a base de dados real de desenvolvimento.

## 8. Antes de publicar no GitHub

Revê as alterações e confirma que não estás a adicionar `.env`, `.env.test`, passwords ou outros segredos:

```powershell
git status
git diff --check
git diff --stat
```

Depois cria um commit na branch de funcionalidade e envia-a para o repositório partilhado:

```powershell
git add .
git commit -m "feat: implementar equipas, tarefas e comunicação em tempo real"
git push -u origin feature/teams-tasks-realtime-client
```

Abre um Pull Request para `main` e pede revisão aos colegas. Não faças push diretamente para `main`.

## Notas de validação

- O JavaScript do backend/cliente passou a verificação de sintaxe.
- O JSX do frontend passou a verificação sintática.
- Os testes unitários passaram neste ambiente.
- O teste de integração ficou por executar porque requer PostgreSQL, as dependências npm instaladas e migrações aplicadas.
- O `package-lock.json` foi deliberadamente excluído do pacote de alterações; executa `npm install` no backend para sincronizá-lo com `package.json` e inclui o lockfile atualizado no commit.
