import mongoose, { Document, Schema } from 'mongoose';

export interface ICard {
  _id: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  position: number;
  labels: string[];
  dueDate?: Date;
  createdAt: Date;
}

export interface IColumn {
  _id: mongoose.Types.ObjectId;
  title: string;
  position: number;
  cards: ICard[];
  createdAt: Date;
}

export interface IBoard extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  background: string;
  owner: mongoose.Types.ObjectId;
  members: mongoose.Types.ObjectId[];
  columns: IColumn[];
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CardSchema = new Schema<ICard>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    position: { type: Number, required: true, default: 0 },
    labels: [{ type: String }],
    dueDate: { type: Date },
  },
  { timestamps: true }
);

const ColumnSchema = new Schema<IColumn>(
  {
    title: { type: String, required: true, trim: true },
    position: { type: Number, required: true, default: 0 },
    cards: [CardSchema],
  },
  { timestamps: true }
);

const BoardSchema = new Schema<IBoard>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    background: { type: String, default: '#0079BF' },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    members: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    columns: [ColumnSchema],
    isPublic: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Board = mongoose.model<IBoard>('Board', BoardSchema);
