# JobTrack – Online Job Application Tracker
> A production-ready Full-Stack Job Application Tracker built with **React 19, Redux Toolkit Query, Express.js, MongoDB Atlas, JWT Authentication**, and a live **Third-Party Job Listings API**.

---

## 🌟 Key Features

1. **JWT Authentication & Security**:
   - Secure registration and login with `bcryptjs` password hashing (salt rounds: 12).
   - JWT authentication middleware protecting all API endpoints.
   - Protected client-side routes redirecting unauthenticated users to `/login`.
   - Never exposes plaintext passwords or database credentials.

2. **User-Specific Application Tracking (Full CRUD)**:
   - **Create**: Add applications with company, position, location, status, applied date, interview date, salary, and notes.
   - **Read**: Live dashboard overview with status counts, keyword search (company/position/location), and status filtering.
   - **Update**: In-place status update dropdown (`Saved`, `Applied`, `Shortlisted`, `Interview`, `Selected`, `Rejected`) and full edit modal.
   - **Delete**: Remove applications with confirmation.
   - Complete data isolation: each user only sees and modifies their own applications.

3. **Global State Management (Redux Toolkit & RTK Query)**:
   - Centralized Redux store with auth slice (persisting token and user in `localStorage`).
   - RTK Query API slice (`jobApi`) with automated cache invalidation tags (`tagTypes: ['Applications', 'User']`).

4. **Third-Party Live Job Vacancies**:
   - Proxies real-time remote job vacancies via backend route `/api/jobs` from the documented Remotive jobs API.
   - Search by role/skill and location.
   - One-click **"+ Save to Tracker"** adds any real vacancy directly to your database tracker.

5. **User Profile & Pipeline Analytics**:
   - Dedicated user profile page displaying account details and pipeline breakdown statistics.
   - One-click sign out.

6. **Vercel & Monorepo Deployment Ready**:
   - Serverless entrypoint in `api/index.js`.
   - SPA routing and API proxy rewrites in `vercel.json`.

---

## 🚀 Quick Start Guide (VS Code)

### 1. Prerequisites
- [Node.js](https://nodejs.org/) v18+ (v20+ recommended)
- [MongoDB](https://www.mongodb.com/) running locally or a [MongoDB Atlas](https://www.mongodb.com/atlas) connection URI.

### 2. Open Project in VS Code
Open the project directory in VS Code:
```bash
code .
```

### 3. Environment Variables
Copy `.env.example` to `.env`:
```env
MONGODB_URI=mongodb://127.0.0.1:27017/jobtrack
JWT_SECRET=jobtrack_super_secure_jwt_dev_key_2026_x98f4
PORT=5000
CLIENT_URL=http://localhost:5173,http://127.0.0.1:5173
VITE_API_URL=/api
```

### 4. Install Dependencies
```bash
npm install
```

### 5. Running the Application
You can run both frontend and backend concurrently or in separate terminals:

**Option A: Run Both Concurrently (Recommended)**
```bash
npm run start:all
```

**Option B: Separate Terminals**
- **Terminal 1 (Backend API Server)**:
  ```bash
  npm run server
  # Server runs on http://localhost:5000
  ```
- **Terminal 2 (Frontend Client)**:
  ```bash
  npm run dev
  # Frontend runs on http://localhost:5173
  ```

Open your browser at `http://localhost:5173`.

---

## 📂 Project Structure

```
JobTrack/
├── api/
│   └── index.js             # Vercel Serverless Function entry point
├── server/
│   ├── models/
│   │   ├── User.js          # Mongoose User model (name, email, password)
│   │   └── Application.js   # Mongoose Application model (user ref, statuses, details)
│   ├── middleware/
│   │   └── auth.js          # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js          # /api/auth: register, login, me
│   │   ├── applications.js  # /api/applications: CRUD + search & filter
│   │   └── jobs.js          # /api/jobs: third-party jobs API proxy
│   ├── app.js               # Express application configuration & CORS
│   ├── db.js                # Cached MongoDB connection module
│   └── server.js            # Local server runner on port 5000
├── src/
│   ├── app/
│   │   └── store.js         # Redux Toolkit store configuration
│   ├── features/
│   │   └── auth/
│   │       └── authSlice.js # Auth slice (token, user, login, logout)
│   ├── services/
│   │   └── jobApi.js        # RTK Query API slice with cache tagging
│   ├── components/
│   │   ├── Navbar.jsx       # Header navigation bar with active links & logout
│   │   └── ProtectedRoute.jsx # Route guard for authenticated pages
│   ├── pages/
│   │   ├── LoginPage.jsx    # User sign-in page
│   │   ├── RegisterPage.jsx # New user registration page
│   │   ├── DashboardPage.jsx# Job tracker dashboard with stats, search & CRUD
│   │   ├── JobsPage.jsx     # Live external vacancies search & save to tracker
│   │   └── ProfilePage.jsx  # User account details & pipeline analytics
│   ├── App.jsx              # React Router configuration
│   ├── App.css              # Responsive styling matching JobTrack brand
│   └── main.jsx             # React DOM root with Redux & Router providers
├── vercel.json              # Vercel serverless and SPA rewrite rules
├── vite.config.js           # Vite config with API proxy
└── package.json             # Unified dependencies & scripts
```

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/health` | Health check endpoint | No |
| `POST` | `/api/auth/register` | Register new user account | No |
| `POST` | `/api/auth/login` | Authenticate user & receive JWT | No |
| `GET` | `/api/auth/me` | Get current logged-in user details | **Yes** |
| `GET` | `/api/applications` | Get user's applications (supports search & status query) | **Yes** |
| `POST` | `/api/applications` | Create new application | **Yes** |
| `GET` | `/api/applications/:id` | Get single application | **Yes** |
| `PATCH` | `/api/applications/:id` | Update application details or status | **Yes** |
| `DELETE` | `/api/applications/:id` | Delete application | **Yes** |
| `GET` | `/api/jobs` | Search live third-party vacancies | No |

---

## 🌐 Vercel Deployment

1. Push this project to GitHub.
2. In Vercel, import the repository.
3. Configure the following **Environment Variables**:
   - `MONGODB_URI`: Your MongoDB Atlas connection string.
   - `JWT_SECRET`: A secure random secret string.
   - `VITE_API_URL`: `/api`
4. Deploy! Vercel will automatically build the React Vite frontend and deploy `api/index.js` as serverless functions.
