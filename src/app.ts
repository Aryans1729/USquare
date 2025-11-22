import express from "express";
import cors from "cors";
import morgan from "morgan";
import { env } from "./config/env";
import { connectMongo } from "./services/mongo";
import { ideaRouter } from "./routes/ideaRoutes";
import { log } from "./utils/logger";

async function bootstrap() {
  await connectMongo();

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(morgan("tiny"));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  app.use("/api/ideas", ideaRouter);

  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    log("Unhandled error", err);
    res.status(500).json({ message: "Internal server error" });
  });

  app.listen(env.PORT, () => {
    log(`API server listening on http://localhost:${env.PORT}`);
  });
}

bootstrap().catch((error) => {
  log("Failed to bootstrap application", error);
  process.exit(1);
});

