require('dotenv').config({ path: __dirname + '/../.env' }); // ensure env loaded

module.exports = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI, // must match .env
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: '7d',
};
