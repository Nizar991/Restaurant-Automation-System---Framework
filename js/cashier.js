/* cashier.js — demo cashier portal. In production this becomes a password-protected page
   (EXTRA: staff login) reading orders from the backend instead of localStorage. */
function renderOrders() {
  const rows = Store.get("orders", []).slice().reverse().map(o =>
    `<tr><td>${esc(o.code)}</td><td>${o.lines.map(l => l.q + "× " + esc(l.n)).join(", ")}${o.note ? "<br><small>Note: " + esc(o.note) + "</small>" : ""}</td><td>${money(o.total)}</td><td>${esc(o.status)}</td></tr>`).join("");
  $("#orders").innerHTML = rows || `<tr><td colspan="4">No orders yet.</td></tr>`;
}
async function redeem() {
  const r = await Services.redeem($("#code").value);
  $("#res").textContent = r.error || (r.type === "order" ? "Order " + r.order.code + " accepted." : "Reward redeemed for " + r.customer + ". Bring-a-friend email queued.");
  $("#code").value = "";
  renderOrders();
}
$("#go").onclick = redeem;
$("#code").addEventListener("keydown", e => { if (e.key === "Enter") redeem(); });
window.addEventListener("storage", renderOrders);   // new orders from the customer tab appear instantly
renderOrders();
