import { model, Schema, Document } from "mongoose";

export interface IdeaEventDocument extends Document {
  ideaId: number;
  submitter: string;
  title: string;
  description: string;
  blockNumber: number;
  transactionHash: string;
  timestamp: number;
  createdAt: Date;
  updatedAt: Date;
}

const ideaEventSchema = new Schema<IdeaEventDocument>(
  {
    ideaId: { type: Number, required: true, index: true, unique: true },
    submitter: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    blockNumber: { type: Number, required: true },
    transactionHash: { type: String, required: true, index: true },
    timestamp: { type: Number, required: true },
  },
  { timestamps: true },
);

export const IdeaEvent = model<IdeaEventDocument>("IdeaEvent", ideaEventSchema);

