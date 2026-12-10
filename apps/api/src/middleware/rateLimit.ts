import type { RequestHandler } from "express";
import rateLimit from "express-rate-limit";
import { extractLast10Digits } from "@star-promoters/utils";

const isTestEnv = process.env.NODE_ENV === "test";

// Developer Notes Section 8: 5 OTP sends per mobile per hour
export const otpSendLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: isTestEnv ? 200 : 5,
  keyGenerator: (req) => {
    const mobile = typeof req.body?.mobile === "string" ? extractLast10Digits(req.body.mobile) : req.ip;
    return `otp:${mobile}`;
  },
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Too many OTP requests for this mobile number. Please try again in an hour.",
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
}) as unknown as RequestHandler;

// Developer Notes Section 8: 20 form posts per IP per hour
export const leadPostLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: isTestEnv ? 500 : 20,
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Too many enquiry submissions from this address. Please call 75027 51555 for immediate help.",
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
}) as unknown as RequestHandler;

// Developer Notes Section 8: 10 reservation attempts per IP per hour
export const reservationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: isTestEnv ? 500 : 10,
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Too many reservation attempts. Please retry shortly or call 75027 51555.",
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
}) as unknown as RequestHandler;
