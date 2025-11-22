import { ethers, LogDescription } from "ethers";
import { env } from "../config/env";
import IdeaRegistryArtifact from "../../abi/IdeaRegistry.json";

const provider = new ethers.JsonRpcProvider(env.CHAIN_RPC_URL, env.CHAIN_ID);
const wallet = new ethers.Wallet(env.PRIVATE_KEY, provider);

const contract = new ethers.Contract(
  env.CONTRACT_ADDRESS,
  IdeaRegistryArtifact.abi,
  wallet,
);

const ideaInterface = new ethers.Interface(IdeaRegistryArtifact.abi);

export interface SubmitIdeaPayload {
  title: string;
  description: string;
}

export async function submitIdeaOnChain(payload: SubmitIdeaPayload) {
  const tx = await contract.submitIdea(payload.title, payload.description);
  const receipt = await tx.wait(env.CONFIRMATIONS);

let parsedEvent: LogDescription | undefined;

  for (const log of receipt.logs ?? []) {
    try {
      const event = ideaInterface.parseLog(log);
      if (event?.name === "IdeaSubmitted") {
        parsedEvent = event;
        break;
      }
    } catch {
      continue;
    }
  }

  return { tx, receipt, event: parsedEvent };
}

export function getIdeaContract() {
  return contract;
}

