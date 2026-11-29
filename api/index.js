import app from '../server/app.js';
import connectDB from '../server/db.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    return app(req, res);
  } catch (error) {
    console.error('Serverless DB connection error:', error);
    return res.status(500).json({
      message: 'Failed to connect to database in serverless function',
      error: error.message,
    });
  }
}
