import mongoose, { Schema, type Document } from 'mongoose';
import { GALLERY_CATEGORIES, type GalleryCategory, type LocalizedString, type MediaAsset } from '@jeevdaya/shared';
import { localizedStringSchema, mediaAssetSubSchema } from './subSchemas.js';

export interface IGalleryImage extends Document {
  image: MediaAsset;
  title: LocalizedString;
  description: LocalizedString;
  category: GalleryCategory;
  featured: boolean;
  order: number;
  legacyId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const galleryImageSchema = new Schema<IGalleryImage>(
  {
    image: { type: mediaAssetSubSchema, required: true },
    title: { type: localizedStringSchema, default: () => ({ hi: '', en: '' }) },
    description: { type: localizedStringSchema, default: () => ({ hi: '', en: '' }) },
    category: { type: String, enum: GALLERY_CATEGORIES, default: 'shelter', index: true },
    featured: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0 },
    legacyId: { type: String, sparse: true, unique: true },
  },
  { timestamps: true, collection: 'gallery_images' },
);

galleryImageSchema.index({ category: 1, order: 1, createdAt: -1 });

export const GalleryImage = mongoose.model<IGalleryImage>('GalleryImage', galleryImageSchema);
