/* =====================================================================
   services.js — every connection to the outside world lives here.
   Each function has a MOCK branch (free, browser only) and a REAL branch
   (calls your backend). Switch with CONFIG.useMock.
   The mock "database" is localStorage, shared with cashier.html.
   ===================================================================== */
const Store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};

// REAL calls: one helper so the backend URL, cookies and tenant id are set in one place.
async function api(path, body) {
  const res = await fetch(CONFIG.apiBase + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ restaurantId: CONFIG.restaurant.id, ...body }),
  });
  if (!res.ok) throw new Error("API " + res.status);
  return res.json();
}

const rkey = phone => CONFIG.restaurant.id + ":" + phone; // phone is unique PER restaurant

const Services = {
  /* ---- Customer recognised by device token (replaces the signup popup on repeat scans) ---- */
  async currentCustomer() {
    // REAL: GET /api/me — server reads the device-token cookie and returns the customer or null.
    const t = Store.get("device", null);
    return Object.values(Store.get("db", {})).find(x => x.token === t) || null;
  },

  /* ---- EXTRA (paid/limited): SMS OTP. Call both in ui.js signupSheet() when CONFIG.features.otp ----
     Providers: Twilio Verify, Firebase Phone Auth. Without OTP a typed phone number is easy to fake. */
  async sendOtp(phone) { return CONFIG.useMock ? { ok: true } : api("/otp/send", { phone }); },
  async verifyOtp(phone, code) { return CONFIG.useMock ? { ok: true } : api("/otp/verify", { phone, code }); },

  /* ---- Signup: server checks phone is new, issues 14-day code and a device token ---- */
  async signup(d) {
    if (!CONFIG.useMock) return api("/signup", d);
    const db = Store.get("db", {});
    if (db[rkey(d.phone)]) return { existing: true };
    const rec = {
      ...d,
      token: crypto.randomUUID ? crypto.randomUUID() : rand(16),
      code: "FD-" + rand(6),
      expires: Date.now() + CONFIG.restaurant.rewardDays * 864e5,
    };
    db[rkey(d.phone)] = rec;
    Store.set("db", db);
    Store.set("device", rec.token);
    return { rec };
  },

  /* ---- Orders ---- */
  _save(o, status, code) {
    const orders = Store.get("orders", []);
    orders.push({
      code, status, at: Date.now(), total: o.total, note: o.note,
      lines: Object.entries(o.items).map(([id, q]) => ({ n: byId(+id).n, q })),
    });
    Store.set("orders", orders);
  },
  async payOnline(o) {
    // EXTRA (fees): REAL = api("/pay/checkout", {order:o}) -> backend creates a Stripe Checkout session
    // (supports Apple Pay / Google Pay) -> redirect the customer to the returned URL.
    if (!CONFIG.useMock) return api("/pay/checkout", { order: o });
    this._save(o, "paid", "P-" + rand(4));
    return { ok: true };
  },
  async cashOrder(o) {
    if (!CONFIG.useMock) return api("/orders/cash", { order: o });
    const code = "C-" + rand(4);
    this._save(o, "waiting for cash", code);
    return { code };
  },

  /* ---- Cashier: redeem an order code (C-xxxx) or a reward code (FD-xxxxxx) ---- */
  async redeem(code) {
    if (!CONFIG.useMock) return api("/cashier/redeem", { code });
    code = code.trim().toUpperCase();
    const orders = Store.get("orders", []);
    const o = orders.find(x => x.code === code);
    if (o) { o.status = "accepted"; Store.set("orders", orders); return { type: "order", order: o }; }
    const db = Store.get("db", {});
    const c = Object.values(db).find(x => x.code === code);
    if (!c) return { error: "Code not found." };
    if (c.expires < Date.now()) return { error: "This code has expired." };
    c.code = null;                 // gone from the customer's profile once redeemed
    c.redeemedAt = Date.now();
    Store.set("db", db);
    this.queueEmail({ to: c.email, type: "bring_a_friend", sendAfter: Date.now() + 30 * 60000 }); // delayed, as agreed
    return { type: "reward", customer: c.first };
  },

  /* ---- EXTRA: email. REAL emails are sent by the BACKEND, never from the browser ----
     Timer jobs (daily): birthday reward (day before), reminder (7 days after).
     Event job: bring-a-friend, 30 min after redemption. Providers: Brevo, Resend, Amazon SES.
     Here the mock only records what WOULD be sent. */
  queueEmail(e) { const q = Store.get("emailQueue", []); q.push(e); Store.set("emailQueue", q); },
};
