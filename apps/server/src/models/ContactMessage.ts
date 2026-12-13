import mongoose, { Schema, type Document } from 'mongoose';
import { CONTACT_SUBJECTS, type ContactSubject } from '@jeevdaya/shared';

export interface IContactMessage extends Document {
  name: string;
  phone: string;
  email: string;
  subject: ContactSubject;
  message: string;
  read: boolean;
  ipHash: string;
  createdAt: Date;
  updatedAt: Date;
}

const contactMessageSchema = new Schema<IContactMessage>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, default: '', trim: true },
    email: { type: String, default: '', trim: true, lowercase: true },
    subject: { type: String, enum: CONTACT_SUBJECTS, default: 'general' },
    message: { type: String, required: true, trim: true },
    read: { type: Boolean, default: false, index: true },
    ipHash: { type: String, default: '', select: false },
  },
  { timestamps: true, collection: 'contact_messages' },
);

contactMessageSchema.index({ read: 1, createdAt: -1 });

export const ContactMessage = mongoose.model<IContactMessage>('ContactMessage', contactMessageSchema);
