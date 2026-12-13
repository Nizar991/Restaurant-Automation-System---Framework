/* app.js — starts the app and wires clicks to actions. */
async function send(text) {
  try {
    const r = await AI.send(text);
    if (r.filters && r.filters.veg) S.veg = true;   // filters come from the assistant reply
    S.reply = r;
  } catch (e) {
    S.reply = { reply: "The assistant is unavailable right now. You can still browse the menu." };
  }
  render();
}
function sendFromBox() { const v = $("#q").value.trim(); if (v) { $("#q").value = ""; send(v); } }

document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  const d = t.dataset;
  if (d.c) { S.cat = d.c; render(); }
  else if (d.v) { S.veg = false; AI.ctx.veg = false; render(); }
  else if (d.a) add(+d.a);
  else if (d.d) dec(+d.d);
  else if (d.opt) send(d.opt);                                    // option buttons are sent as the next chat message
  else if (d.ids) { d.ids.split(",").forEach(i => S.cart[i] = (S.cart[i] || 0) + 1); render(); }
  else if (d.note) { S.note = d.note; S.reply = { reply: "Added “" + d.note + "” to your order notes." }; render(); }
  else if (t.id === "bar") cartSheet();
  else if (t.id === "rw") rewardSheet();
  else if (t.id === "ask") sendFromBox();
});
$("#q").addEventListener("keydown", e => { if (e.key === "Enter") sendFromBox(); });

async function refreshCustomer() { S.cust = await Services.currentCustomer(); render(); }
window.addEventListener("focus", refreshCustomer);   // e.g. after the cashier redeems the code in another tab

(async function start() {
  document.documentElement.style.setProperty("--brand", CONFIG.restaurant.brand);
  S.ref = new URLSearchParams(location.search).get("ref");   // referral link: ?ref=CODE
  await refreshCustomer();
  if (!S.cust) signupSheet();   // known device (token) skips the popup
})();
