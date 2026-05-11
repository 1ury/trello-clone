# 🗂️ Kanban Board — Clone do Trello

Um clone completo do Trello construído com **Node.js**, **TypeScript** e **React**. Projeto full-stack com autenticação, drag-and-drop, labels e gestão de boards.

![Stack](https://img.shields.io/badge/TypeScript-5.3-blue?style=flat-square&logo=typescript)
![Stack](https://img.shields.io/badge/Node.js-20-green?style=flat-square&logo=node.js)
![Stack](https://img.shields.io/badge/React-18-blue?style=flat-square&logo=react)
![Stack](https://img.shields.io/badge/MongoDB-Atlas-green?style=flat-square&logo=mongodb)

## ✨ Funcionalidades

- 🔐 **Autenticação** — Registro e login com JWT
- 📋 **Boards** — Crie e gerencie múltiplos boards com cores personalizadas
- 📊 **Colunas** — Adicione, renomeie e delete colunas
- 🃏 **Cards** — Crie cards com título, descrição, etiquetas coloridas e data limite
- 🖱️ **Drag & Drop** — Mova cards entre colunas e reordene com @dnd-kit
- 🏷️ **Labels** — 10 cores de etiquetas para categorizar cards
- 📅 **Data limite** — Indique datas de entrega com alerta de atraso
- 📱 **Responsivo** — Funciona em desktop e mobile

## 🛠️ Stack

| Camada | Tecnologia |
|--------|-----------|
| **Backend** | Node.js, Express, TypeScript |
| **Database** | MongoDB (Mongoose) |
| **Auth** | JWT + bcrypt |
| **Frontend** | React 18, TypeScript, Vite |
| **DnD** | @dnd-kit/core + @dnd-kit/sortable |
| **Roteamento** | React Router v6 |
| **HTTP Client** | Axios |

## 🚀 Rodando Localmente

### Pré-requisitos

- Node.js 18+
- MongoDB local ou conta no [MongoDB Atlas](https://cloud.mongodb.com) (gratuito)

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/trello-clone.git
cd trello-clone
```

### 2. Configure o Backend

```bash
cd backend
cp .env.example .env
```

Edite o `.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<usuario>:<senha>@cluster.mongodb.net/trello-clone
JWT_SECRET=minha_chave_secreta_super_segura_aqui
FRONTEND_URL=http://localhost:5173
```

```bash
npm install
npm run dev
```

### 3. Configure o Frontend

```bash
cd ../frontend
cp .env.example .env
# Deixe VITE_API_URL=/api (o proxy do Vite já redireciona para o backend)
npm install
npm run dev
```

Acesse: **http://localhost:5173**

## ☁️ Deploy Online

### Backend — [Render.com](https://render.com) (gratuito)

1. Crie uma conta em render.com
2. **New → Web Service** → conecte seu repositório GitHub
3. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `node dist/index.js`
4. Em **Environment Variables**, adicione:
   - `MONGO_URI` → sua string de conexão do MongoDB Atlas
   - `JWT_SECRET` → uma chave secreta longa
   - `FRONTEND_URL` → URL do seu frontend (ex: `https://meu-kanban.vercel.app`)
   - `NODE_ENV` → `production`

### Frontend — [Vercel](https://vercel.com) (gratuito)

1. Crie uma conta em vercel.com
2. **New Project** → importe do GitHub
3. Configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
4. Em **Environment Variables**, adicione:
   - `VITE_API_URL` → URL do seu backend no Render (ex: `https://meu-kanban-api.onrender.com/api`)
5. **Deploy**!

### Banco de dados — [MongoDB Atlas](https://cloud.mongodb.com) (gratuito)

1. Crie um cluster M0 (gratuito)
2. Crie um usuário de banco de dados
3. Em **Network Access**, adicione `0.0.0.0/0` (permitir todos os IPs)
4. Copie a Connection String e cole no `MONGO_URI`

## 📁 Estrutura do Projeto

```
trello-clone/
├── backend/
│   ├── src/
│   │   ├── controllers/    # Lógica das rotas
│   │   ├── middleware/     # Auth middleware
│   │   ├── models/         # Schemas do Mongoose
│   │   ├── routes/         # Definição das rotas
│   │   ├── types/          # Tipos TypeScript
│   │   └── index.ts        # Entry point
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Card/       # KanbanCard + CardModal
│   │   │   └── Column/     # KanbanColumn
│   │   ├── contexts/       # AuthContext
│   │   ├── pages/          # Login, Register, Dashboard, Board
│   │   ├── services/       # API client (Axios)
│   │   ├── types/          # Tipos compartilhados
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── .gitignore
├── package.json
└── README.md
```

## 📡 API Endpoints

### Auth
| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/auth/register` | Criar conta |
| `POST` | `/api/auth/login` | Login |
| `GET` | `/api/auth/me` | Dados do usuário autenticado |

### Boards
| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/boards` | Listar boards do usuário |
| `POST` | `/api/boards` | Criar board |
| `GET` | `/api/boards/:id` | Buscar board por ID |
| `PUT` | `/api/boards/:id` | Atualizar board |
| `DELETE` | `/api/boards/:id` | Deletar board |

### Colunas
| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/boards/:id/columns` | Adicionar coluna |
| `PUT` | `/api/boards/:id/columns/:colId` | Atualizar coluna |
| `DELETE` | `/api/boards/:id/columns/:colId` | Deletar coluna |
| `POST` | `/api/boards/:id/columns/move` | Mover coluna |

### Cards
| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/boards/:id/columns/:colId/cards` | Adicionar card |
| `PUT` | `/api/boards/:id/columns/:colId/cards/:cardId` | Atualizar card |
| `DELETE` | `/api/boards/:id/columns/:colId/cards/:cardId` | Deletar card |
| `POST` | `/api/boards/:id/cards/move` | Mover card (drag & drop) |

## 📄 Licença

MIT — fique à vontade para usar, modificar e distribuir.
