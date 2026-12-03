require('dotenv').config();
const { connectDB } = require('./src/config/db');
const { seedIfEmpty } = require('./src/utils/seed');
const { createApp } = require('./src/app');

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDB();
    await seedIfEmpty();

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`🚀 AstroMadhupriya Backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();

