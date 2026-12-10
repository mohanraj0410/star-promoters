import cors from "cors";
import express from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { prisma } from "@star-promoters/database";
import { env } from "./config/env";
import { openApiSpec } from "./docs/openapi";
import { publicRouter } from "./modules/public.routes";
import { webhooksRouter } from "./modules/webhooks.routes";
import { errorMiddleware } from "./utils/http";

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || env.corsOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(null, true);
        }
      },
      credentials: true,
    })
  );

  app.use(
    express.json({
      limit: "5mb",
      verify: (req, _res, buf) => {
        (req as { rawBody?: string }).rawBody = buf.toString("utf8");
      },
    })
  );
  app.use(express.urlencoded({ extended: true }));

  app.get("/health", async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({
        status: "ok",
        phase: "phase-01-public-website",
        database: "connected",
        timestampUtc: new Date().toISOString(),
      });
    } catch {
      res.status(503).json({ status: "degraded", database: "disconnected" });
    }
  });

  // Swagger / OpenAPI Documentation
  app.get("/api/openapi.json", (_req, res) => res.json(openApiSpec));
  app.use("/api/docs", swaggerUi.serve as unknown as express.RequestHandler[], swaggerUi.setup(openApiSpec) as unknown as express.RequestHandler);

  // Phase 01 Public Website & Webhook Modules
  app.use("/api/webhooks", webhooksRouter);
  app.use("/api", publicRouter);

  app.use(errorMiddleware);
  return app;
}
