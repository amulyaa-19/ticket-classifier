import type { Request, Response } from 'express';
import Ticket from '../models/Ticket.js';
import { classifyEmail } from '../services/classifier.js';

export const processTicket = async (req: Request, res: Response): Promise<void> => {
  try {
    // 1. Extract data from the incoming request body
    const { email_id, title, body, locker_number, location } = req.body;

    // 2. Basic Validation: Ensure required fields are present
    if (!email_id || !title || !body) {
      res.status(400).json({
        status: 'error',
        message: 'Missing required fields: email_id, title, and body are mandatory.'
      });
      return;
    }

    // 3. Pass the email text to our classification engine
    const classification = classifyEmail(title, body);

    // 4. Create a new Ticket document for the database
    const newTicket = new Ticket({
      email_id,
      title,
      body,
      locker_number,
      location,
      category: classification.category,
      priority: classification.priority,
      suggested_auto_reply: classification.suggested_auto_reply
    });

    // 5. Save to MongoDB
    await newTicket.save();

    // 6. Return the success JSON response
    res.status(201).json({
      email_id: newTicket.email_id,
      status: 'success',
      data: {
        category: newTicket.category,
        priority: newTicket.priority,
        suggested_auto_reply: newTicket.suggested_auto_reply
      }
    });

  } catch (error: any) {
    // Handle duplicate email_id (Mongoose unique constraint error code 11000)
    if (error.code === 11000) {
      res.status(409).json({
        status: 'error',
        message: 'A ticket with this email_id has already been processed.'
      });
      return;
    }

    console.error('Error processing ticket:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error while processing the ticket.'
    });
  }
};


export const getTickets = async (req: Request, res: Response): Promise<void> => {
  try {
    // 1. Extract optional query parameters for filtering
    const { status, priority, category } = req.query;
    
    // 2. Build a dynamic filter object
    const filter: any = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;

    // 3. Fetch tickets from the database
    // We sort by createdAt: -1 to get the newest tickets first
    const tickets = await Ticket.find(filter).sort({ createdAt: -1 });

    // 4. Return the data
    res.status(200).json({
      status: 'success',
      count: tickets.length,
      data: tickets
    });

  } catch (error) {
    console.error('Error fetching tickets:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error while fetching tickets.'
    });
  }
};