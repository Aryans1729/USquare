import { model, Schema, Document } from "mongoose";

export interface IdeaRequestDocument extends Document {
  title: string;
  description: string;
  walletAddress: string;
  transactionHash?: string;
  ideaId?: number;
  status: "pending" | "confirmed" | "failed";
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ideaRequestSchema = new Schema<IdeaRequestDocument>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    walletAddress: { type: String, required: true, index: true },
    transactionHash: { type: String, index: true },
    ideaId: { type: Number, index: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "failed"],
      default: "pending",
    },
    errorMessage: { type: String },
  },
  {
    timestamps: true,
  },
);

export const IdeaRequest = model<IdeaRequestDocument>("IdeaRequest", ideaRequestSchema);

