# Deployment Guide

This guide details how to deploy the Task Management full-stack application to production.

## Deployment Strategy

The project is separated into a frontend (React/Vite) and a backend (Node.js/Express). 
The easiest modern deployment strategy is:
- **Frontend**: Vercel or Netlify
- **Backend**: Render or Heroku
- **Database**: MongoDB Atlas

---

## 1. Deploy Database (MongoDB Atlas)
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Allow access from anywhere (`0.0.0.0/0`) in the Network Access settings.
3. Create a Database User and save the password.
4. Go to **Connect > Connect your application** and copy the Connection String.

---

## 2. Deploy Backend (Render)
1. Push your repository to GitHub.
2. Sign up on [Render](https://render.com/) and create a new **Web Service**.
3. Connect your GitHub repository.
4. **Settings:**
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `node server.js`
5. **Environment Variables:**
   - `NODE_ENV`: `production`
   - `MONGO_URI`: `(Your MongoDB Atlas Connection String)`
   - `JWT_SECRET`: `(Generate a secure random string)`
   - `JWT_EXPIRE`: `30d`
   - `CLIENT_URL`: `(The future URL of your deployed frontend)`
6. Click **Deploy**. Note the deployed URL (e.g., `https://task-backend.onrender.com`).

---

## 3. Deploy Frontend (Vercel)
1. Sign up on [Vercel](https://vercel.com/) and click **Add New Project**.
2. Connect your GitHub repository.
3. **Settings:**
   - Root Directory: `Frontend`
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. **Environment Variables:**
   - `VITE_API_URL`: `https://task-backend.onrender.com/api` (The URL from step 2 + `/api`)
   - `VITE_SOCKET_URL`: `https://task-backend.onrender.com` (The exact URL from step 2 without `/api`)
5. Click **Deploy**.

---

## 4. Final Security Check
Go back to your Backend (Render) Environment Variables and ensure `CLIENT_URL` strictly matches your new Vercel Frontend URL (e.g., `https://task-frontend.vercel.app`). This secures CORS.

## (Alternative) Deploy using Docker Compose
If you prefer running everything on a single VPS (like DigitalOcean or AWS EC2):
1. SSH into your instance.
2. Install Docker and Docker Compose.
3. Clone this repository.
4. Ensure `.env` variables are correctly set in the `docker-compose.yml` file.
5. Run `docker-compose up -d --build`.
