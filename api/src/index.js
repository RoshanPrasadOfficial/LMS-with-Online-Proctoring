require('dotenv').config();
const express = require('express');
const http = require('http');
const helmet = require('helmet');
const cors = require('cors');
const { initDb } = require('./db/index');
const { initSocket } = require('./socket');
const logger = require('./utils/logger');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const examRoutes = require('./routes/exams');
const questionRoutes = require('./routes/questions');
const examRoutesAttempt = require('./routes/exam');
const proctorRoutes = require('./routes/proctor');
const violationRoutes = require('./routes/violations');
const resultRoutes = require('./routes/results');
const candidateRoutes = require('./routes/candidate');
const notificationRoutes = require('./routes/notifications');
const reportRoutes = require('./routes/reports');


const app = express();
const server = http.createServer(app);


app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept']
}));

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "script-src": ["'self'", "'unsafe-eval'"], // Allows Next.js dev tools
      },
    },
    crossOriginResourcePolicy: false,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/exam', examRoutesAttempt);
app.use('/api/proctor', proctorRoutes);
app.use('/api/violations', violationRoutes);
app.use('/api/results', resultRoutes);
app.use('/api/candidate', candidateRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reports', reportRoutes);


app.use(errorHandler);

const port = process.env.PORT || 5000;

initDb()
  .then(() => {
    logger.info('Database initialized successfully');
  })
  .catch((err) => {
    logger.error('Failed to initialize DB', err);
    console.warn('Starting server without database connection due to errors.');
  })
  .finally(() => {
    const io = initSocket(server);
    server.listen(port, () => {
      logger.info(`Server listening on port ${port}`);
    });
  });

module.exports = { app, server };
