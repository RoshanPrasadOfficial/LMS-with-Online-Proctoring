# Codevocado Secure Exam Backend

Production-ready Node.js (Express) backend for an AI-powered secure online examination platform.

Quick start

1. Copy `.env.example` to `.env` and update values.
2. Install dependencies: `npm install`
3. Start locally: `npm run dev` or use `docker-compose up --build`

Project highlights
- MySQL (Sequelize) primary DB
- Redis for sessions/cache
- JWT + refresh tokens
- Socket.IO for live monitoring
- AI proctoring proxy endpoints
- Modular structure and Docker-ready

See `src/docs/openapi.yaml` for API surfaces.
