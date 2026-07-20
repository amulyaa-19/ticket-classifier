import mongoose, { Schema, Document } from 'mongoose';

// 1. The TypeScript Interface
export interface ITicket extends Document {
  email_id: string;
  title: string;
  body: string;
  category: string;
  priority: string;
  status: string;
  locker_number?: string; // Optional, as some general queries won't have one
  location?: string;      
  suggested_auto_reply?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 2. The Mongoose Schema
const ticketSchema: Schema = new Schema(
  {
    email_id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    
    // Using enums ensures only valid categories are saved
    category: { 
      type: String, 
      required: true,
      enum: ['LOCKER_ACCESS_ISSUE', 'BOOKING_ALLOTMENT', 'BILLING_PAYMENT', 'COMPLAINT_DAMAGE', 'ACCOUNT_KYC', 'GENERAL_QUERY', 'OTHER']
    },
    priority: { 
      type: String, 
      required: true,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
    },
    status: { 
      type: String, 
      default: 'OPEN',
      enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED']
    },
    
    locker_number: { type: String },
    location: { type: String },
    suggested_auto_reply: { type: String }
  },
  {
    timestamps: true // Automatically manages createdAt and updatedAt fields
  }
);

export default mongoose.model<ITicket>('Ticket', ticketSchema);