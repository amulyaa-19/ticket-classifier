import { Router } from 'express';
import { processTicket, getTickets } from '../controllers/ticketController.js';

const router = Router();

// POST route to submit a new email for classification
router.post('/classify', processTicket);
router.get('/', getTickets);

export default router;