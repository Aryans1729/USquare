import { env } from "../config/env";
import { connectMongo } from "../services/mongo";
import { getIdeaContract } from "../services/blockchain";
import { IdeaEvent } from "../models/IdeaEvent";
import { IdeaRequest } from "../models/IdeaRequest";
import { log } from "../utils/logger";

async function bootstrapListener() {
  await connectMongo();
  const contract = getIdeaContract();

  log(`Listening for IdeaSubmitted events on ${env.CONTRACT_ADDRESS}`);

  contract.on("IdeaSubmitted", async (ideaId, submitter, title, description, timestamp, event) => {
    try {
      await IdeaEvent.findOneAndUpdate(
        { ideaId: Number(ideaId) },
        {
          ideaId: Number(ideaId),
          submitter,
          title,
          description,
          timestamp: Number(timestamp),
          blockNumber: event.blockNumber,
          transactionHash: event.transactionHash,
        },
        { upsert: true, new: true },
      );

      await IdeaRequest.findOneAndUpdate(
        {
          $or: [
            { ideaId: Number(ideaId) },
            { transactionHash: event.transactionHash },
          ],
        },
        {
          ideaId: Number(ideaId),
          status: "confirmed",
          transactionHash: event.transactionHash,
        },
      );

    } catch (error) {
      log("Failed processing IdeaSubmitted event", error);
    }
  });
}

bootstrapListener().catch((error) => {
  log("Listener crashed", error);
  process.exit(1);
});

