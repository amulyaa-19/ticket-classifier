import express, { type Application, type Request, type Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import ticketRoutes from './routes/ticketRoutes.js';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;


app.use(cors());
app.use(express.json()); // Allows our API to read JSON from the request body


// Basic Health Check Route
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'API is running' });
});


app.use('/api/tickets', ticketRoutes);

const startServer = async () => {
  await connectDB(); 
  
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
};

startServer();