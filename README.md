# English Learning Web App

A full-stack English learning application built with **Next.js** and **FastAPI**, designed to be deployed seamlessly on **Vercel**.

## Tech Stack
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **Backend**: Python FastAPI (Running as Vercel Serverless Functions)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

## Features
- **Home**: Overview of the app.
- **Vocabulary**: List of words with meanings and examples fetched from the Python backend.
- **Quiz**: Interactive quizzes to test your knowledge.
- **Progress**: Track your quiz history using `localStorage`.

## Local Development

### 1. Prerequisites
- Node.js installed
- Python 3.9+ installed

### 2. Install Dependencies
```bash
# Frontend
npm install

# Backend (optional for local if only running next dev, but good to have)
pip install -r requirements.txt
```

### 3. Run Development Server
You can run the Next.js dev server which is configured to rewrite `/api` requests to the local FastAPI server.

To run both concurrently:
- Start FastAPI (Backend):
  ```bash
  python -m uvicorn api.index:app --reload
  ```
- Start Next.js (Frontend):
  ```bash
  npm run dev
  ```

*Note: In development, `next.config.js` is set to proxy `/api` to `http://127.0.0.1:8000`.*

## Deployment to Vercel

This project is pre-configured for Vercel.

1. Push your code to a GitHub repository.
2. Connect the repository to Vercel.
3. Vercel will automatically detect the `vercel.json` and `api/index.py` and deploy the Python backend as a serverless function.
4. The frontend will be built and deployed as a Next.js app.

## Project Structure
- `app/`: Next.js pages and layouts.
- `api/`: Python FastAPI backend.
- `public/`: Static assets.
- `vercel.json`: Vercel routing configuration.
- `requirements.txt`: Python dependencies.
