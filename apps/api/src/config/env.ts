import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });

export const env = {
  port: Number(process.env.API_PORT || 4000),
  nodeEnv: process.env.NODE_ENV || "development",
  databaseUrl: process.env.DATABASE_URL || "",
  jwtSecret: process.env.JWT_SECRET || "star-promoters-dev-jwt-secret-key-2026-coimbatore",
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "star-promoters-dev-refresh-secret-key-2026-cbe",
  otpSigningSecret: process.env.OTP_SIGNING_SECRET || "star-promoters-dev-otp-secret-key-2026-cbe",
  corsOrigins: (process.env.CORS_ORIGINS || "http://localhost:3001,http://localhost:3002,http://localhost:3003")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  paymentGatewayProvider: process.env.PAYMENT_GATEWAY_PROVIDER || "sandbox",
  paymentGatewayKeyId: process.env.PAYMENT_GATEWAY_KEY_ID || "rzp_test_starpromoters",
  paymentGatewayKeySecret: process.env.PAYMENT_GATEWAY_KEY_SECRET || "rzp_test_secret_dev_only",
  paymentGatewayWebhookSecret: process.env.PAYMENT_GATEWAY_WEBHOOK_SECRET || "sp_webhook_secret_dev_only",
  paymentGatewayEnabled: process.env.PAYMENT_GATEWAY_ENABLED !== "false",
  whatsappVerifyToken: process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || "sp_meta_flow_verify_token",
  whatsappAppSecret: process.env.WHATSAPP_APP_SECRET || "sp_meta_app_secret_dev",
  externalCrmWebhookUrl: process.env.EXTERNAL_CRM_WEBHOOK_URL || "",
  externalCrmApiKey: process.env.EXTERNAL_CRM_API_KEY || "",
  bypassPlaceholderGuard: process.env.BYPASS_PLACEHOLDER_GUARD === "true",
  uploadStorageDir: path.resolve(process.cwd(), process.env.UPLOAD_STORAGE_DIR || "../../storage/uploads"),
  backupDir: path.resolve(process.cwd(), process.env.BACKUP_DIR || "../../storage/backups"),
};
