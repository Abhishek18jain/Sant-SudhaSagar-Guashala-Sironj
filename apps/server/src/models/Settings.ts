import mongoose, { Schema, type Document } from 'mongoose';
import { LANGS, type Lang, type LocalizedString, type MediaAsset } from '@jeevdaya/shared';
import { localizedStringSchema, mediaAssetSubSchema } from './subSchemas.js';

export interface ISettings extends Document {
  key: 'site';
  siteName: LocalizedString;
  tagline: LocalizedString;
  defaultLanguage: Lang;
  metaDescription: LocalizedString;
  ogImage: MediaAsset | null;
  createdAt: Date;
  updatedAt: Date;
}

const settingsSchema = new Schema<ISettings>(
  {
    key: { type: String, default: 'site', unique: true },
    siteName: { type: localizedStringSchema, required: true },
    tagline: { type: localizedStringSchema, default: () => ({ hi: '', en: '' }) },
    defaultLanguage: { type: String, enum: LANGS, default: 'hi' },
    metaDescription: { type: localizedStringSchema, default: () => ({ hi: '', en: '' }) },
    ogImage: { type: mediaAssetSubSchema, default: null },
  },
  { timestamps: true, collection: 'settings' },
);

export const Settings = mongoose.model<ISettings>('Settings', settingsSchema);
