# TaskFlow

**TaskFlow** is a full-stack SaaS Task Management System built with the MERN stack (MongoDB, Express.js, React.js, Node.js) and Tailwind CSS.

## Project Objective

TaskFlow is designed to help individuals and product teams organize work, track deadlines, visualize productivity in real time, and manage task lifecycles through a clean, responsive SaaS interface—featuring JWT authentication, strict per-user data isolation, list/grid views, and a drag-and-drop Kanban board.

---

## Live Hosted Project & Repository

- **Live Frontend:** `[Pending deployment — add your Vercel/Netlify URL here]`
- **Live Backend API:** `[Pending deployment — add your Render URL here]`
- **GitHub Repository:** `[Add your GitHub repository URL here, e.g. https://github.com/<your-username>/TaskFlow]`

---

## Features

- **Authentication & Security:**
  - User registration and login with `bcryptjs` password hashing and signed JWTs.
  - Protected backend routes (`Authorization: Bearer <token>`) and strict user-level ownership checks on every task endpoint.
  - Protected frontend routes with automatic session verification and logout.
- **Real-Time Dashboard Analytics:**
  - Live statistics cards: Total, Completed, Pending, In-Progress, and Overdue tasks.
  - 4 interactive **Recharts** visualizations: Task Completion Overview, Priority Distribution, Task Status Distribution, and Weekly Productivity.
  - Recent Activity feed and Upcoming Deadlines tracker.
- **My Tasks Workspace:**
  - Toggle between **List** and **Grid** views.
  - Search by title, filter by status, priority, category, or overdue state, and sort by newest, oldest, due date, or priority.
  - Loading skeletons and context-aware empty states.
- **Drag-and-Drop Kanban Board:**
  - Three columns (**Pending**, **In Progress**, **Completed**) powered by `@dnd-kit/core`.
  - Dragging cards across columns updates task status in MongoDB with optimistic UI updates.
- **Profile & Settings:**
  - Update profile details (`name`, `jobTitle`, `bio`), change password securely, and persist notification & application preferences (`defaultView`, `defaultPriority`) in MongoDB.

---

## Technology Stack

### Frontend
- **React.js** (Vite) & **JavaScript** (ES6+)
- **Tailwind CSS** (`@tailwindcss/vite`)
- **React Router DOM**
- **Axios**
- **Lucide React** (icons)
- **Recharts** (analytics charts)
- **@dnd-kit/core** (Kanban drag-and-drop)

### Backend
- **Node.js** & **Express.js** (ES Modules)
- **MongoDB Atlas** / **MongoDB** & **Mongoose**
- **JSON Web Tokens (`jsonwebtoken`)** & **`bcryptjs`**
- **`dotenv`** & **`cors`**

---

## Environment Variables

> Never commit `.env` files or credentials. Use `.env.example` templates only.

### Backend (`backend/.env`)

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Backend HTTP port | `5001` |
| `NODE_ENV` | Runtime environment | `development` or `production` |
| `MONGO_URI` | MongoDB Atlas or local MongoDB URI | `mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/taskflow` |
| `JWT_SECRET` | Secret key for signing JWTs | `replace_with_a_strong_secret_key` |
| `JWT_EXPIRES_IN` | JWT expiration window | `7d` |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated | `http://localhost:5173` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | Base URL of the TaskFlow backend API | `http://localhost:5001/api` |

---

## Installation & Local Setup

### Prerequisites
- **Node.js** (v18+ recommended) & **npm**
- **MongoDB Atlas** cluster (or **Docker** for local MongoDB)

### 1. Clone the Repository
```bash
git clone https://github.com/<your-username>/TaskFlow.git
cd TaskFlow
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` with your `MONGO_URI` and a strong `JWT_SECRET`, then start the server:
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open **http://localhost:5173/** in your browser.

### 4. Run Tests & Production Build
```bash
npm --prefix backend test
npm --prefix frontend run build
```

---

## Docker Setup (Local Full Stack)

Run MongoDB, the Express backend, and the Nginx-served React frontend together with Docker Compose:

```bash
docker compose up --build
```

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5001`
- **MongoDB:** `mongodb://localhost:27017/taskflow` (persisted in volume `taskflow_mongo_data`)

To stop all containers:
```bash
docker compose down
```

---

## REST API Documentation

Base URL: `http://localhost:5001/api`

### Health

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Root API welcome message |
| `GET` | `/api/health` | Public | Service health, environment, and timestamp |

### Authentication & Profile

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Bearer | Get authenticated user's profile |
| `POST` | `/api/auth/logout` | Bearer | Acknowledge session logout |
| `PUT` | `/api/auth/profile` | Bearer | Update `name`, `jobTitle`, `bio`, and `preferences` |
| `PUT` | `/api/auth/password` | Bearer | Verify `currentPassword` and update to `newPassword` |

### Tasks (User-Scoped)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/tasks` | Bearer | List authenticated user's tasks (supports `?status=` and `?priority=`) |
| `GET` | `/api/tasks/:id` | Bearer | Get single task details (returns `403` if owned by another user) |
| `POST` | `/api/tasks` | Bearer | Create task (`title`, `description`, `priority`, `status`, `category`, `dueDate`) |
| `PUT` | `/api/tasks/:id` | Bearer | Update task fields or status |
| `DELETE` | `/api/tasks/:id` | Bearer | Delete a task |

---

## Screenshots

> Add captured screenshots to `docs/screenshots/` before final submission.

| View | Preview |
| --- | --- |
| **Overview Dashboard** | `![TaskFlow Overview](docs/screenshots/overview.png)` |
| **My Tasks (List & Grid)** | `![TaskFlow My Tasks](docs/screenshots/tasks.png)` |
| **Kanban Board** | `![TaskFlow Kanban](docs/screenshots/kanban.png)` |

---

## Deployment Guide (MongoDB Atlas + Render + Vercel)

### Step 1: Set Up MongoDB Atlas
1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access (`0.0.0.0/0` for Render, or Render's outbound IPs).
3. Copy your connection string (`mongodb+srv://<user>:<password>@<cluster>.mongodb.net/taskflow?retryWrites=true&w=majority`).

### Step 2: Deploy Backend to Render
1. Push your repository to GitHub (verify `.env` is **not** committed).
2. In [Render](https://render.com), click **New + → Blueprint** (uses [render.yaml](render.yaml)) or **Web Service**:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Set environment variables in Render:
   - `NODE_ENV` = `production`
   - `PORT` = `5001`
   - `MONGO_URI` = your MongoDB Atlas URI
   - `JWT_SECRET` = strong random secret
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_URL` = your deployed frontend URL (e.g. `https://taskflow.vercel.app`)
4. Deploy and verify `https://<your-render-service>.onrender.com/api/health` returns `200 OK`.

### Step 3: Deploy Frontend to Vercel
1. In [Vercel](https://vercel.com), import your GitHub repository.
2. Set **Root Directory** to `frontend` (Framework Preset: **Vite**; [frontend/vercel.json](frontend/vercel.json) handles SPA rewrites).
3. Add environment variable:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`
4. Deploy and verify login, registration, and task creation against the live backend.
