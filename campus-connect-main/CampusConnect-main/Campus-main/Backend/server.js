const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') }); // Load env first
console.log('DEBUG MONGODB_URI:', process.env.MONGODB_URI);

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const { connectDB, checkConnectionStatus } = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const logRoutes = require('./utils/routeLogger');

const app = express();

// --------------------
// CORS setup
// --------------------
// Allow specific origins and enable credentials
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'https://campus-connect-frontend.vercel.app'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('CORS policy: Origin not allowed'));
    }
  },
  credentials: true, // Allow cookies/auth headers
  methods: ['GET','POST','PUT','DELETE','OPTIONS','PATCH'],
  allowedHeaders: [
    'X-CSRF-Token', 'X-Requested-With', 'Accept', 'Accept-Version',
    'Content-Length', 'Content-MD5', 'Content-Type', 'Date', 'X-Api-Version', 'Authorization'
  ]
}));

// Handle preflight OPTIONS requests
app.options('*', cors({
  origin: allowedOrigins,
  credentials: true
}));

// --------------------
// Middleware
// --------------------
app.use(express.json());
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

// --------------------
// Health check
// --------------------
app.get('/health', (req, res) => {
  res.json({ status: 'ok', database: checkConnectionStatus() });
});

// --------------------
// API routes
// --------------------
const apiRouter = express.Router();
app.use('/api/v1', apiRouter);
apiRouter.use('/auth', require('./routes/authRoutes'));
// Add other routes similarly
 apiRouter.use('/users', require('./routes/userRoutes'));
// ...

// Debug route to list routes
apiRouter.get('/routes', (req, res) => {
  const routes = [];
  app._router.stack.forEach(middleware => {
    if (middleware.route) {
      routes.push(middleware.route.path);
    } else if (middleware.name === 'router') {
      middleware.handle.stack.forEach(handler => {
        if (handler.route) routes.push(handler.route.path);
      });
    }
  });
  res.json({ availableRoutes: routes });
});

// Base route
app.get('/', (req, res) => res.send('API is running'));

// --------------------
// Error handling
// --------------------
app.use(notFound);
app.use(errorHandler);

// --------------------
// Start server
// --------------------
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  const server = app.listen(PORT, () => {
    console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    logRoutes(app);
  });

  process.on('unhandledRejection', err => {
    console.error('UNHANDLED REJECTION! 💥 Shutting down...');
    console.error(err.name, err.message);
    server.close(() => process.exit(1));
  });

  return server;
};

// Only start server if not in test environment
if (process.env.NODE_ENV !== 'test') startServer();

module.exports = { app, startServer };
