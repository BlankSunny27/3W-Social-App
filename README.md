# 3W Social — MERN Mini Social Post App

A responsive mini social network built for the 3W Business Full Stack Internship assignment.

## Features
- Signup and login with bcrypt password hashing and JWT authentication
- Public feed showing posts from all users
- Create text posts, image posts, or posts containing both
- Like/unlike posts with instant UI updates
- Add comments and show commenter usernames
- Two MongoDB collections only: `users` and `posts`
- Responsive React UI with plain CSS (no Tailwind)

## Stack
- Frontend: React + Vite + plain CSS
- Backend: Node.js + Express
- Database: MongoDB Atlas + Mongoose
- Authentication: JWT + bcryptjs
- Image uploads: Cloudinary (recommended for deployment); image URL is also supported

## Project structure
```text
3W-Social-App/
├── backend/
│   ├── config/cloudinary.js
│   ├── middleware/auth.js
│   ├── models/User.js
│   ├── models/Post.js
│   ├── routes/auth.js
│   ├── routes/posts.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   ├── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── styles.css
    ├── .env.example
    ├── index.html
    └── package.json
```

## Requirements
Install Node.js (LTS) and create a MongoDB Atlas database. For image uploads in production, create a Cloudinary account.

## Run locally

### 1. Backend
Open a terminal in `backend`:

```bash
npm install
```

Copy `.env.example` to `.env` and fill in:
- `MONGODB_URI`: your MongoDB Atlas connection string
- `JWT_SECRET`: a long random secret
- `CLIENT_URL`: `http://localhost:5173`
- Cloudinary values (optional locally, required for file uploads)

Then run:

```bash
npm run dev
```

Backend runs at `http://localhost:5000`.

### 2. Frontend
Open a second terminal in `frontend`:

```bash
npm install
```

Copy `.env.example` to `.env` (default API URL is already localhost), then run:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Image uploads
The app accepts an image file and uploads it to Cloudinary. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in backend `.env`. If Cloudinary is not configured, users can still create image posts by entering an image URL.

## Deployment
1. Push the project to a public GitHub repository.
2. Deploy `backend` as a Render Web Service. Build command: `npm install`; start command: `npm start`. Add all backend environment variables.
3. Deploy `frontend` on Vercel with Root Directory `frontend`, build command `npm run build`, output directory `dist`. Set `VITE_API_URL` to the deployed backend URL plus `/api`.
4. Set backend `CLIENT_URL` to the deployed frontend URL.
5. Use MongoDB Atlas for `MONGODB_URI` and Cloudinary for image uploads.

## Important notes
- The application uses exactly two Mongoose models/collections: `User` and `Post`.
- Likes and comments are embedded in each post document, so no third collection is created.
- Do not commit `.env` files or real credentials to GitHub.
