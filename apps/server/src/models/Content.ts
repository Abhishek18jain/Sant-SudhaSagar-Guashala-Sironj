import mongoose, { Schema, type Document } from 'mongoose';
import { CONTENT_KEYS, type ContentKey } from '@jeevdaya/shared';

export interface IContent extends Document {
  key: ContentKey;
  data: Record<string, unknown>;
  updatedBy?: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const contentSchema = new Schema<IContent>(
  {
    key: { type: String, enum: CONTENT_KEYS, required: true, unique: true },
    data: { type: Schema.Types.Mixed, required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true, collection: 'contents' },
);

export const Content = mongoose.model<IContent>('Content', contentSchema);
