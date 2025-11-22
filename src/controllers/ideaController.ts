import { Request, Response } from "express";
import { z } from "zod";
import { IdeaRequest } from "../models/IdeaRequest";
import { submitIdeaOnChain } from "../services/blockchain";

const ideaSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  walletAddress: z.string().startsWith("0x").length(42),
});

export async function createIdea(req: Request, res: Response) {
  const parsed = ideaSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.flatten() });
  }

  const payload = parsed.data;

  const ideaRequest = await IdeaRequest.create({
    title: payload.title,
    description: payload.description,
    walletAddress: payload.walletAddress,
  });

  try {
    const { tx, event } = await submitIdeaOnChain({
      title: payload.title,
      description: payload.description,
    });

    ideaRequest.transactionHash = tx.hash;
    ideaRequest.status = "confirmed";
    ideaRequest.ideaId = event?.args?.ideaId ? Number(event.args.ideaId) : undefined;
    await ideaRequest.save();

    return res.status(201).json({
      message: "Idea submitted",
      data: {
        request: ideaRequest,
        transactionHash: tx.hash,
      },
    });
  } catch (error) {
    ideaRequest.status = "failed";
    ideaRequest.errorMessage = error instanceof Error ? error.message : "Blockchain call failed";
    await ideaRequest.save();

    return res.status(500).json({
      message: "Failed to submit idea on-chain",
      error: ideaRequest.errorMessage,
    });
  }
}

export async function listIdeas(_req: Request, res: Response) {
  const ideas = await IdeaRequest.find().sort({ createdAt: -1 }).lean();
  return res.json({ data: ideas });
}

