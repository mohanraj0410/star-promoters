import { env } from "./config/env";
import { createApp } from "./app";
import { startScheduledJobs } from "./services/jobs.service";

const app = createApp();

app.listen(env.port, () => {
  console.log(`[Star Promoters API] Running on http://localhost:${env.port}`);
  console.log(`[Star Promoters API] Swagger docs at http://localhost:${env.port}/api/docs`);
  startScheduledJobs();
});
