# Blog Application

A full-stack Blog Application developed as part of my Codemax Digital Solutions Full Stack Web Development virtual internship.

## Features
- User registration and login pages
- Blog dashboard
- Create and publish blogs
- REST API integration
- Fetch and display blogs dynamically
- Input validation and error handling

## Technologies Used
- HTML
- CSS
- JavaScript
- Node.js
- Express.js

## Project Structure
- Frontend: HTML, CSS and JavaScript
- Backend: Node.js and Express.js
- API routes: `backend/routes/blogRoutes.js`

## How to Run

### 1. Start the backend

Open a terminal inside the `backend` folder:

```bash
npm install
node server.js
```

Backend runs at `http://localhost:5000`.

### 2. Start the frontend

Open another terminal inside the project folder:

```bash
npx http-server -p 5500
```

Open `http://localhost:5500/dashboard.html`.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/blogs` | Fetch all blogs |
| POST | `/api/blogs` | Create a new blog |

## Note
Blog data is currently stored in a temporary in-memory array. Data resets when the backend server restarts.

## Developed By
Siddhi

Siddhi Pawar
