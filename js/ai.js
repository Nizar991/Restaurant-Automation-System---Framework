/* =====================================================================
   ai.js — the menu assistant, with per-chat memory.
   MEMORY: AI.history holds this chat's messages. Every request sends the
   last 10, so follow-ups ("make it spicy") work. The model has no memory
   of its own; the history is what gives it one.
   MOCK: keyword rules (free). REAL: set CONFIG.useMock=false and the
   backend calls Gemini / OpenAI / Claude. See backend/README.md for the
   system prompt and the JSON reply format below.

   Reply format (same for mock and real):
   { intent:"menu"|"off_topic", reply:"text", options:["Burgers","Pizza"],
     item_ids:[2,7,9], filters:{veg:true}, note:"No onions" }
   ===================================================================== */
const MENU_WORDS = /menu|food|eat|hungry|drink|veg|meat|burger|pizza|side|dessert|sweet|spicy|onion|combo|meal|price|cheap|budget|order|recommend|suggest|best|allerg|gluten|vegan|lunch|dinner|snack/;

const AI = {
  history: [],                                   // chat memory
  ctx: { veg: false, noOnion: false, awaiting: null }, // facts remembered during this chat (mock only)

  reset() { this.history = []; this.ctx = { veg: false, noOnion: false, awaiting: null }; },

  async send(text) {
    this.history.push({ role: "user", content: text });
    const r = CONFIG.useMock
      ? this.mock(text)
      : await api("/ai", { message: text, history: this.history.slice(-10) });
    this.history.push({ role: "assistant", content: r.reply });
    return r;
  },

  /* ---------- MOCK (delete when the real API is connected) ---------- */
  pool() {
    return CONFIG.menu.filter(m => (!this.ctx.veg || m.v) && (!this.ctx.noOnion || !m.i.includes("onion")));
  },
  combo(cat) {
    const p = this.pool(), first = c => p.find(m => m.c === c);
    const ids = [first(cat), first("Sides"), first("Drinks")].filter(Boolean).map(m => m.id);
    return { intent: "menu", reply: "Suggested " + cat.toLowerCase() + " combo: " + ids.map(i => byId(i).n).join(" + ") + ".", item_ids: ids };
  },
  mock(t) {
    t = t.toLowerCase();
    const c = this.ctx;
    if (c.awaiting === "combo") {            // follow-up answered using memory
      c.awaiting = null;
      if (/burger/.test(t)) return this.combo("Burgers");
      if (/pizza/.test(t)) return this.combo("Pizza");
    }
    if (!MENU_WORDS.test(t)) return { intent: "off_topic", reply: "I can only help with this restaurant’s menu." };
    if (/veg|no meat|eat meat/.test(t)) { c.veg = true; return { intent: "menu", reply: "Showing vegetarian items only. Want a combo?", filters: { veg: true }, options: ["Build a combo"] }; }
    if (/onion/.test(t)) { c.noOnion = true; return { intent: "menu", reply: "I will avoid onion items from now on. Add “No onions” as a special request on your order?", note: "No onions" }; }
    if (/combo|meal/.test(t)) { c.awaiting = "combo"; return { intent: "menu", reply: "Would you like burgers or pizza?", options: ["Burgers", "Pizza"] }; }
    if (/spicy/.test(t)) {
      const ids = this.pool().filter(m => m.i.includes("chilli")).map(m => m.id);
      return ids.length ? { intent: "menu", reply: "Our spicy pick:", item_ids: ids } : { intent: "menu", reply: "No spicy items match your current preferences." };
    }
    if (/cheap|budget|price/.test(t)) {
      const ids = this.pool().sort((a, b) => a.p - b.p).slice(0, 3).map(m => m.id);
      return { intent: "menu", reply: "Lowest prices on the menu:", item_ids: ids };
    }
    if (/best|recommend|suggest|hungry/.test(t)) {
      const p = this.pool(), ids = ["Burgers", "Pizza", "Desserts"].map(k => p.find(m => m.c === k)).filter(Boolean).map(m => m.id);
      return { intent: "menu", reply: "Popular right now:", item_ids: ids };
    }
    return { intent: "menu", reply: "Tap a category, or tell me what you feel like: “spicy”, “vegetarian”, “combo”, “cheap”." };
  },
};
