# Task Management Dashboard

A full-stack, real-time Task Management SaaS application built with the MERN stack (MongoDB, Express, React, Node.js) and Vite.

## Features

- **JWT Authentication**: Secure user registration, login, and protected routes.
- **Real-Time Collaboration**: Websocket (Socket.io) integration for instant task notifications.
- **Analytics Dashboard**: Dynamic Recharts-powered dashboard calculating completion rates, active projects, and team workloads.
- **Task Kanban/Grid/List**: Create, update, filter, sort, and delete tasks in multiple dynamic views.
- **Project Workspaces**: Manage projects, deadlines, and assign teams.
- **Responsive Glassmorphism UI**: Beautiful, modern UI using TailwindCSS and Framer Motion.

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Recharts, React Router, Socket.io-client.
- **Backend**: Node.js, Express, MongoDB, Mongoose, Socket.io, JWT, bcryptjs.

## Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB installed locally or a MongoDB Atlas URI

### 1. Installation

Clone the repository and install dependencies for both the frontend and backend.

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../Frontend
npm install
```

### 2. Environment Variables
Copy the `.env.example` file to the respective directories and fill in your values.
- `server/.env`
- `Frontend/.env`

### 3. Database Seeding (Optional)
To populate the database with mock data for testing:
```bash
cd server
npm run seed
```

### 4. Running the Application Locally
Run the backend server:
```bash
cd server
npm run dev
```

Run the frontend client (in a new terminal):
```bash
cd Frontend
npm run dev
```

Visit `http://localhost:5173` in your browser.

## Deployment
Please refer to `DEPLOYMENT.md` for production deployment instructions.

## API Documentation
Please refer to `API_DOCS.md` for the REST API endpoint references.
