require('dotenv').config();
const app = require('./app');
const prisma = require('./config/db');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Verify database connection
    await prisma.$connect();
    console.log('Database connection has been established successfully.');

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Healthcheck endpoint: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('Database connection failed. Server shutdown initiated.', error);
    process.exit(1);
  }
}

startServer();
