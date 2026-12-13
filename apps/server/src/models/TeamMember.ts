import mongoose, { Schema, type Document } from 'mongoose';
import type { LocalizedString, MediaAsset } from '@jeevdaya/shared';
import { localizedStringSchema, mediaAssetSubSchema } from './subSchemas.js';

export interface ITeamMember extends Document {
  name: LocalizedString;
  designation: LocalizedString;
  photo: MediaAsset | null;
  photoPosition: string;
  order: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const teamMemberSchema = new Schema<ITeamMember>(
  {
    name: { type: localizedStringSchema, required: true },
    designation: { type: localizedStringSchema, default: () => ({ hi: '', en: '' }) },
    photo: { type: mediaAssetSubSchema, default: null },
    photoPosition: { type: String, default: 'center 25%' },
    order: { type: Number, default: 0, index: true },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, collection: 'team_members' },
);

export const TeamMember = mongoose.model<ITeamMember>('TeamMember', teamMemberSchema);
