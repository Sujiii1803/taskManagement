# API Documentation

Base URL: `/api`

All protected routes require an `Authorization` header:
`Authorization: Bearer <token>`

---

## Auth Endpoints (`/api/auth`)

### `POST /register`
Register a new user.
- **Body**: `{ name, email, password }`
- **Response**: `{ success, token }`

### `POST /login`
Log in an existing user.
- **Body**: `{ email, password }`
- **Response**: `{ success, token }`

### `GET /me`
Get current logged in user details.
- **Headers**: `Authorization`
- **Response**: `{ success, data: UserObject }`

---

## User Endpoints (`/api/users`)

### `GET /`
Get all users (Requires Admin role).
- **Headers**: `Authorization`
- **Response**: `{ success, count, data: { users: [] } }`

---

## Project Endpoints (`/api/projects`)

### `GET /`
Get all projects.
- **Headers**: `Authorization`
- **Response**: `{ success, count, data: { projects: [] } }`

### `POST /`
Create a new project.
- **Headers**: `Authorization`
- **Body**: `{ title, description, status, dueDate, color, members: [UserIds] }`
- **Response**: `{ success, data: { project: ProjectObject } }`

### `PUT /:id`
Update an existing project.
- **Headers**: `Authorization`
- **Body**: Any project fields to update.
- **Response**: `{ success, data: { project: ProjectObject } }`

### `DELETE /:id`
Delete a project.
- **Headers**: `Authorization`
- **Response**: `{ success, data: {} }`

---

## Task Endpoints (`/api/tasks`)

### `GET /`
Get all tasks.
- **Headers**: `Authorization`
- **Response**: `{ success, count, data: { tasks: [] } }`

### `POST /`
Create a new task.
- **Headers**: `Authorization`
- **Body**: `{ title, description, status, priority, dueDate, projectId, assignee }`
- **Response**: `{ success, data: { task: TaskObject } }`

### `PUT /:id`
Update an existing task.
- **Headers**: `Authorization`
- **Body**: Any task fields to update.
- **Response**: `{ success, data: { task: TaskObject } }`

### `DELETE /:id`
Delete a task.
- **Headers**: `Authorization`
- **Response**: `{ success, data: {} }`

---

## Analytics Endpoints (`/api/analytics`)

### `GET /dashboard`
Get real-time dashboard aggregated metrics.
- **Headers**: `Authorization`
- **Response**: `{ success, data: { metrics: { totalTasks, completedTasks, inProgressTasks, todoTasks, reviewTasks } } }`

### `GET /trends`
Get task completion trend data by day.
- **Headers**: `Authorization`
- **Response**: `{ success, data: { trends: [ { name: "Day", completed: 5 }, ... ] } }`

---

## WebSocket Events

Namespace: `/`

### Client -> Server
- Establish Connection with Authentication Token in handshake:
  `io("http://localhost:5000", { auth: { token: JWT } })`

### Server -> Client
- `notification`: Emits when a task is assigned to the authenticated user.
  - **Payload**: `{ message: "You have been assigned a new task: Task Title", task: TaskObject }`
