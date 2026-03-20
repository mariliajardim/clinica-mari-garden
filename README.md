# Sistema de Atendimento Inteligente para Clínicas Médicas

Projeto acadêmico desenvolvido com **Node.js + Express** no backend e **Vue.js** no frontend, com foco em:

- cadastro e login seguro com JWT;
- agendamento de consultas;
- verificação de horário disponível;
- consulta automática de endereço pelo CEP;
- alerta de clima/previsão de chuva no dia da consulta;
- painel/lista de consultas para gerenciamento.

## Estrutura do projeto

```bash
clinic-system-real/
  backend/
  frontend/
  README.md
```

## Funcionalidades implementadas

### Backend
- Cadastro de usuários (`patient` ou `secretary`)
- Login com geração de token JWT
- Rotas protegidas por autenticação
- CRUD de agendamentos
- Bloqueio de horário duplicado (`date + time`)
- Integração com ViaCEP
- Integração com OpenWeatherMap
- MongoDB com Mongoose

### Frontend
- Tela de cadastro
- Tela de login
- Tela de agendamento
- Preenchimento automático do endereço por CEP
- Aviso de clima/previsão de chuva
- Painel/lista de consultas
- Edição e exclusão de consultas

## Tecnologias utilizadas
- Node.js
- Express
- MongoDB / Mongoose
- JWT
- bcryptjs
- Vue.js (via CDN)
- Axios
- ViaCEP
- OpenWeatherMap

## Como executar

### 1. Backend
Entre na pasta `backend` e instale as dependências:

```bash
npm install
```

Crie um arquivo `.env` com base no `.env.example`:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/clinic_system
JWT_SECRET=troque_este_segredo
OPENWEATHER_API_KEY=sua_chave_openweather
FRONTEND_URL=http://127.0.0.1:5500
```

Inicie o backend:

```bash
npm run dev
```

### 2. Frontend
O frontend é estático. Você pode abrir o arquivo `frontend/index.html` em uma extensão como **Live Server** no VS Code.

Se estiver usando Live Server, o endereço normalmente será:

```text
http://127.0.0.1:5500/frontend/
```

## Fluxo sugerido para teste
1. Cadastrar um usuário paciente.
2. Cadastrar um usuário secretário.
3. Fazer login.
4. Criar um agendamento.
5. Informar CEP e clicar em **Buscar CEP**.
6. Verificar o aviso de clima.
7. Conferir a lista de consultas.
8. Testar edição e exclusão.

## Endpoints principais

### Autenticação
- `POST /api/auth/register`
- `POST /api/auth/login`

### Agendamentos
- `GET /api/appointments`
- `POST /api/appointments`
- `PUT /api/appointments/:id`
- `DELETE /api/appointments/:id`

### Utilidades
- `GET /api/utils/cep/:cep`
- `GET /api/utils/weather?city=Rio%20de%20Janeiro&date=2026-03-25`

## Observações importantes
- Para consultar o clima, é necessário criar uma conta no OpenWeatherMap e gerar uma chave de API.
- A previsão da API gratuita cobre datas próximas; em datas muito distantes a previsão pode não estar disponível.
- Se você não tiver MongoDB local, pode usar MongoDB Atlas e trocar a `MONGODB_URI`.

## O que mostrar na entrega
- print da tela de cadastro;
- print da tela de login;
- print do formulário de agendamento;
- print do endereço preenchido via CEP;
- print do aviso de clima;
- print do painel/lista de consultas;
- link do GitHub.
