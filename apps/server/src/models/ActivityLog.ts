import mongoose, { Schema, type Document } from 'mongoose';

export type ActivityAction = 'create' | 'update' | 'delete' | 'login' | 'password';
export type ActivityEntity = 'post' | 'gallery' | 'team' | 'content' | 'settings' | 'message' | 'admin';

export interface IActivityLog extends Document {
  action: ActivityAction;
  entity: ActivityEntity;
  label: string;
  actorId?: mongoose.Types.ObjectId | null;
  createdAt: Date;
}

const activityLogSchema = new Schema<IActivityLog>(
  {
    action: { type: String, enum: ['create', 'update', 'delete', 'login', 'password'], required: true },
    entity: {
      type: String,
      enum: ['post', 'gallery', 'team', 'content', 'settings', 'message', 'admin'],
      required: true,
    },
    label: { type: String, required: true, maxlength: 200 },
    actorId: { type: Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'activity_logs' },
);

activityLogSchema.index({ createdAt: -1 });

export const ActivityLog = mongoose.model<IActivityLog>('ActivityLog', activityLogSchema);
