// Local stand-in for the Paystack API, for development and browser tests only.
//
// It implements the few things the backend and browser touch:
//   POST /transaction/initialize      (backend → Paystack)
//   GET  /transaction/verify/:ref     (backend → Paystack)
//   GET  /transaction, GET /refund    (backend → Paystack; the daily check)
//   GET  /checkout/:ref               (browser; the hosted checkout page)
//
// Paying on the checkout page marks the transaction successful, sends a signed
// `charge.success` webhook to the backend, then redirects to the callback URL,
// the same order of events as real Paystack.
//
// Env:
//   PAYSTACK_MOCK_PORT    default 4010
//   PAYSTACK_SECRET_KEY   must match the backend's (a fake sk_test_ value)
//   WEBHOOK_URL           default http://127.0.0.1:4000/api/v1/webhooks/paystack
//   CHECKOUT_BASE         default https://checkout.paystack.com/__local_mock__
//
// The checkout URL handed to the browser looks like a real Paystack URL so the
// portal's isSafeCheckoutUrl() check (which only allows paystack.com) still
// applies unchanged. Browser tests intercept CHECKOUT_BASE/* and forward it to
// this server's /checkout/:ref (see e2e/support/fixtures.ts).
//
// Run: node e2e/support/paystack-mock.mjs
import { createServer } from "node:http";
import { createHmac } from "node:crypto";

const PORT = Number(process.env.PAYSTACK_MOCK_PORT || 4010);
const SECRET = process.env.PAYSTACK_SECRET_KEY || "sk_test_local_mock";
const WEBHOOK_URL = process.env.WEBHOOK_URL || "http://127.0.0.1:4000/api/v1/webhooks/paystack";
const CHECKOUT_BASE = (process.env.CHECKOUT_BASE || "https://checkout.paystack.com/__local_mock__").replace(/\/+$/, "");

if (!SECRET.startsWith("sk_test_")) {
  console.error("paystack-mock: refusing to run with a non-test key");
  process.exit(1);
}

/** @type {Map<string, {reference:string, amount:number, currency:string, email:string, status:string, callbackUrl?:string, paidAt?:string, id:number, createdAt:string}>} */
const txs = new Map();
let nextId = 1000;

const json = (res, status, body) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function sendWebhook(tx) {
  const raw = JSON.stringify({
    event: "charge.success",
    data: {
      id: tx.id,
      status: "success",
      reference: tx.reference,
      amount: tx.amount,
      currency: tx.currency,
      paid_at: tx.paidAt,
      channel: "card",
      customer: { email: tx.email },
    },
  });
  const signature = createHmac("sha512", SECRET).update(raw).digest("hex");
  try {
    const r = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "x-paystack-signature": signature },
      body: raw,
    });
    console.log(`paystack-mock: webhook ${tx.reference} → ${r.status}`);
  } catch (e) {
    console.error(`paystack-mock: webhook ${tx.reference} failed: ${e.message}`);
  }
}

const server = createServer((req, res) => {
  let raw = "";
  req.on("data", (c) => (raw += c));
  req.on("end", async () => {
    const url = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`);

    // ── Hosted checkout (browser) ──
    const co = /^\/checkout\/([^/]+)$/.exec(url.pathname);
    if (co) {
      const tx = txs.get(decodeURIComponent(co[1]));
      if (!tx) return json(res, 404, { status: false, message: "Unknown transaction" });
      if (req.method === "POST") {
        const outcome = new URLSearchParams(raw).get("outcome");
        if (outcome === "success" && tx.status !== "success") {
          tx.status = "success";
          tx.paidAt = new Date().toISOString();
          await sendWebhook(tx);
        } else if (outcome === "failed") {
          tx.status = "failed";
        }
        const cb = new URL(tx.callbackUrl || "http://localhost:3000/portal/payments/callback");
        cb.searchParams.set("trxref", tx.reference);
        cb.searchParams.set("reference", tx.reference);
        res.writeHead(303, { location: cb.toString() });
        return res.end();
      }
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(`<!doctype html><meta charset="utf-8"><title>Test checkout</title>
<body style="font-family:sans-serif;max-width:28rem;margin:4rem auto">
<p><strong>Paystack test checkout (local mock)</strong></p>
<p>Reference: ${esc(tx.reference)}<br>Amount: ${esc(tx.currency)} ${(tx.amount / 100).toLocaleString("en-NG")}<br>Email: ${esc(tx.email)}</p>
<form method="post"><button name="outcome" value="success">Pay (test)</button>
<button name="outcome" value="failed">Fail payment</button></form></body>`);
    }

    // ── Server API (backend) ──
    if (req.headers.authorization !== `Bearer ${SECRET}`) {
      return json(res, 401, { status: false, message: "Invalid key" });
    }
    if (req.method === "POST" && url.pathname === "/transaction/initialize") {
      let body;
      try {
        body = JSON.parse(raw || "{}");
      } catch {
        return json(res, 400, { status: false, message: "Invalid JSON" });
      }
      txs.set(body.reference, {
        reference: body.reference,
        amount: Number(body.amount),
        currency: body.currency || "NGN",
        email: body.email,
        status: "ongoing",
        callbackUrl: body.callback_url,
        id: nextId++,
        createdAt: new Date().toISOString(),
      });
      return json(res, 200, {
        status: true,
        message: "Authorization URL created",
        data: {
          authorization_url: `${CHECKOUT_BASE}/${encodeURIComponent(body.reference)}`,
          access_code: `ac_${body.reference}`,
          reference: body.reference,
        },
      });
    }
    const ver = /^\/transaction\/verify\/(.+)$/.exec(url.pathname);
    if (req.method === "GET" && ver) {
      const tx = txs.get(decodeURIComponent(ver[1]));
      if (!tx) return json(res, 400, { status: false, message: "Transaction reference not found" });
      return json(res, 200, {
        status: true,
        message: "Verification successful",
        data: {
          id: tx.id,
          status: tx.status,
          reference: tx.reference,
          amount: tx.amount,
          currency: tx.currency,
          paid_at: tx.paidAt ?? null,
          channel: "card",
        },
      });
    }
    // Listing, for the backend's daily check. Refunds made "in the dashboard" don't exist here.
    if (req.method === "GET" && (url.pathname === "/transaction" || url.pathname === "/refund")) {
      const all = url.pathname === "/refund" ? [] : [...txs.values()];
      const perPage = 50;
      const page = Number(url.searchParams.get("page")) || 1;
      return json(res, 200, {
        status: true,
        message: "Records retrieved",
        data: all.slice((page - 1) * perPage, page * perPage).map((tx) => ({
          id: tx.id,
          status: tx.status,
          reference: tx.reference,
          amount: tx.amount,
          currency: tx.currency,
          paid_at: tx.paidAt ?? null,
          created_at: tx.createdAt,
          channel: "card",
        })),
        meta: { total: all.length, page, perPage, pageCount: Math.ceil(all.length / perPage) },
      });
    }
    json(res, 404, { status: false, message: "Not found" });
  });
});

server.listen(PORT, "127.0.0.1", () => console.log(`paystack-mock listening on http://127.0.0.1:${PORT}`));
