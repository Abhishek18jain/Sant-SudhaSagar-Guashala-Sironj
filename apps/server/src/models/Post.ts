import mongoose, { Schema, type Document } from 'mongoose';
import type { LocalizedString, MediaAsset, PostStatus } from '@jeevdaya/shared';
import { localizedStringSchema, mediaAssetSubSchema } from './subSchemas.js';

export interface IPost extends Document {
  title: LocalizedString;
  slug: string;
  excerpt: LocalizedString;
  content: LocalizedString;
  coverImage: MediaAsset | null;
  status: PostStatus;
  seo: {
    title: LocalizedString;
    description: LocalizedString;
  };
  publishedAt: Date | null;
  legacyId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const postSchema = new Schema<IPost>(
  {
    title: { type: localizedStringSchema, required: true },
    slug: { type: String, required: true, unique: true, trim: true },
    excerpt: { type: localizedStringSchema, default: () => ({ hi: '', en: '' }) },
    content: { type: localizedStringSchema, default: () => ({ hi: '', en: '' }) },
    coverImage: { type: mediaAssetSubSchema, default: null },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    seo: {
      title: { type: localizedStringSchema, default: () => ({ hi: '', en: '' }) },
      description: { type: localizedStringSchema, default: () => ({ hi: '', en: '' }) },
    },
    publishedAt: { type: Date, default: null, index: true },
    legacyId: { type: String, sparse: true, unique: true },
  },
  { timestamps: true, collection: 'posts' },
);

postSchema.index({ status: 1, publishedAt: -1, createdAt: -1 });

export const Post = mongoose.model<IPost>('Post', postSchema);
