/**
 * Settings for the test copy of the app. Every key here is made up: nothing in this file is a secret.
 * Port 3105, never 3000: on the owner's server 3000 is the live site.
 */
const PORT = 3105;
export const FAKES_PORT = 3106;
export const SMTP_PORT = 3107;
export const HOST = `localhost:${PORT}`;
export const BASE = `http://127.0.0.1:${PORT}`;
export const FAKES = `http://127.0.0.1:${FAKES_PORT}`;
export const MONGO = process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017/portfolify_test";

// These tests write and delete data, so they only ever talk to a throwaway database on this machine.
if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/portfolify_test$/.test(MONGO)) {
  throw new Error("Refusing to run: the test database must be portfolify_test on this machine");
}

export const appEnv = {
  MONGODB_URI: MONGO,
  PORT: String(PORT),
  NEXTAUTH_URL: `http://${HOST}`,
  NEXTAUTH_SECRET: "test-only-nextauth-secret",
  CRON_SECRET: "test-only-cron-secret",
  NEXT_PUBLIC_MAIN_DOMAIN: HOST,
  NEXT_PUBLIC_ROOT_DOMAIN: HOST,
  NEXT_PUBLIC_BRAND_DOMAIN: "portfolify.test",
  NEXT_PUBLIC_APP_NAME: "portfolify.test",
  GOOGLE_CLIENT_ID: "test-only",
  GOOGLE_CLIENT_SECRET: "test-only",
  SMTP_HOST: "127.0.0.1",
  SMTP_PORT: String(SMTP_PORT),
  SMTP_SECURE: "false",
  SMTP_USER: "test",
  SMTP_PASS: "test",
  SMTP_FROM: "noreply@portfolify.test",
  RAZORPAY_KEY_ID: "rzp_test_only",
  RAZORPAY_KEY_SECRET: "test-only-razorpay-secret",
  NEXT_PUBLIC_RAZORPAY_KEY_ID: "rzp_test_only",
  RAZORPAY_WEBHOOK_SECRET: "test-only-webhook-secret",
  RAZORPAY_PLAN_1M: "plan_test_1m",
  RAZORPAY_PLAN_3M: "plan_test_3m",
  RAZORPAY_PLAN_6M: "plan_test_6m",
  RAZORPAY_PLAN_12M: "plan_test_12m",
  // Empty on purpose: no AI, no logo lookups, no shared cache.
  OPENAI_API_KEY: "",
  UPSTASH_REDIS_REST_URL: "",
  UPSTASH_REDIS_REST_TOKEN: "",
  BRANDFETCH_CLIENT_ID: "",
  LOGO_DEV_PUBLISHABLE_KEY: "",
  LOGO_DEV_SECRET_KEY: "",
  NEXT_TELEMETRY_DISABLED: "1",
};
