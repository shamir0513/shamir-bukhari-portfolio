# Shamir Bukhari — Developer Portfolio

A responsive personal portfolio built for Task 1 of the Full Stack Web Development internship.

## Stack

- React.js + Vite
- HTML5 / CSS3 / JavaScript
- Node.js + Express
- Nodemailer for contact emails
- GitHub-ready source structure

## Features

- Interactive navigation
- Responsive design
- Dark/light mode
- About, skills, projects and experience
- Interactive resume download
- GitHub and LinkedIn links
- Contact form API
- SEO metadata
- Mobile-friendly layout

## 1. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal.

## 2. Backend setup

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and add your email credentials.

For Gmail, use a Google App Password rather than your normal password.

Then:

```bash
npm start
```

The API runs on port 5000.

## 3. Personalize before publishing

Edit `frontend/src/main.jsx`:

- Email
- GitHub URL
- LinkedIn URL
- Resume filename
- Project GitHub links
- Project descriptions
- Experience details

Put your PDF resume at:

`frontend/public/resume.pdf`

## 4. GitHub

Create a repository named something like:

`shamir-portfolio`

Then upload the project.

## 5. Deployment

Recommended:

- Frontend: Vercel
- Backend: Render
- Source: GitHub

If frontend and backend are deployed separately, update the fetch URL in `frontend/src/main.jsx` from:

`http://localhost:5000/api/contact`

to your deployed backend API URL.

## Important

Do not commit `.env` or real email passwords to GitHub.
