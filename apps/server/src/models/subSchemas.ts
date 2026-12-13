import { Schema } from 'mongoose';

export const localizedStringSchema = new Schema(
  {
    hi: { type: String, default: '' },
    en: { type: String, default: '' },
  },
  { _id: false },
);

export const mediaAssetSubSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    provider: {
      type: String,
      enum: ['cloudinary', 'local', 'static', 'external'],
      required: true,
    },
    width: { type: Number },
    height: { type: Number },
    alt: { type: localizedStringSchema, default: () => ({ hi: '', en: '' }) },
    managed: { type: Boolean, default: false },
  },
  { _id: false },
);
