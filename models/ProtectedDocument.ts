import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProtectedDocument extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  cloudinaryUrl: string;
  userId: string;
  orderId: string;
  createdAt: Date;
}

const ProtectedDocumentSchema = new Schema<IProtectedDocument>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    cloudinaryUrl: {
      type: String,
      required: [true, 'Cloudinary URL is required'],
      trim: true,
    },
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      index: true,
    },
    orderId: {
      type: String,
      required: [true, 'Order ID is required'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

ProtectedDocumentSchema.index({ userId: 1, createdAt: -1 });

const ProtectedDocument: Model<IProtectedDocument> =
  mongoose.models.ProtectedDocument ||
  mongoose.model<IProtectedDocument>('ProtectedDocument', ProtectedDocumentSchema);

export default ProtectedDocument;
