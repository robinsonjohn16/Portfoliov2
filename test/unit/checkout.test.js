/** What checkout asks Razorpay for. The login and Razorpay are stand-ins here; payments.test.js drives the real route. */
import { beforeEach, describe, expect, it, vi } from "vitest";

const login = vi.hoisted(() => ({ session: null }));
const create = vi.hoisted(() => vi.fn(async (order) => ({ id: "order_1", ...order })));
vi.mock("next-auth/next", () => ({ getServerSession: async () => login.session }));
vi.mock("@/lib/auth", () => ({ authOptions: {} }));
vi.mock("razorpay", () => ({ default: class { orders = { create }; } }));
process.env.RAZORPAY_KEY_ID = "rzp_test_unit";
process.env.RAZORPAY_KEY_SECRET = "unit";
const { POST } = await import("@/app/api/payments/razorpay/create-order/route.js");

const buy = (body) => POST(new Request("http://localhost/x", { method: "POST", body: JSON.stringify(body) }));
const id = "a".repeat(24);

describe("checkout", () => {
  beforeEach(() => {
    create.mockClear();
    login.session = { user: { id, email: "buyer@example.test" } };
  });
  it("asks for the agreed price of each plan, for the person signed in", async () => {
    for (const [period, amount] of Object.entries({ "1m": 14900, "3m": 34900, "6m": 59900, "12m": 99900 })) {
      const res = await buy({ period, amount: 1, userId: "someone-else" });
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ orderId: "order_1", amount, currency: "INR", planId: "pro", period });
      const order = create.mock.lastCall[0];
      expect(order).toMatchObject({ amount, currency: "INR", notes: { userId: id, planId: "pro", period, email: "buyer@example.test" } });
      expect(order.receipt).toMatch(new RegExp(`^rcpt_${id}_[0-9a-z]+$`));
      expect(order.receipt.length).toBeLessThanOrEqual(40);
    }
    await buy({});
    expect(create.mock.lastCall[0].notes.period).toBe("1m");
  });
  it("refuses a plan that does not exist, and a visitor", async () => {
    for (const period of ["2m", "", null, "constructor", "toString", "__proto__"]) expect((await buy({ period })).status, String(period)).toBe(400);
    for (const session of [null, {}, { user: {} }]) {
      login.session = session;
      expect((await buy({ period: "1m" })).status).toBe(401);
    }
    expect(create).not.toHaveBeenCalled();
  });
  it("says so when payments are not set up or Razorpay fails, and gives no order", async () => {
    for (const key of ["RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET"]) {
      vi.stubEnv(key, "");
      expect((await buy({ period: "1m" })).status, key).toBe(503);
      vi.unstubAllEnvs();
    }
    expect(create).not.toHaveBeenCalled();
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    create.mockRejectedValueOnce(new Error("Razorpay is down"));
    const res = await buy({ period: "1m" });
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Failed to create order" });
    log.mockRestore();
  });
});
