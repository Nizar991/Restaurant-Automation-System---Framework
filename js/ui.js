/* ui.js — everything drawn on screen (menu, assistant panel, popups). No business logic here. */
const S = { cat: "All", veg: false, cart: {}, note: "", reply: null, cust: null, ref: null };

const count = () => Object.values(S.cart).reduce((a, b) => a + b, 0);
const total = () => Object.entries(S.cart).reduce((a, [i, q]) => a + byId(+i).p * q, 0);
function add(id) { S.cart[id] = (S.cart[id] || 0) + 1; render(); }
function dec(id) { if (--S.cart[id] <= 0) delete S.cart[id]; render(); }

function render() {
  $("#rn").textContent = CONFIG.restaurant.name;
  $("#chips").innerHTML = ["All", ...CONFIG.cats].map(c => `<button class="chip${S.cat === c ? " on" : ""}" data-c="${esc(c)}">${esc(c)}</button>`).join("")
    + (S.veg ? `<button class="chip on" data-v="1">Vegetarian ✕</button>` : "");

  const items = CONFIG.menu.filter(m => (S.cat === "All" || m.c === S.cat) && (!S.veg || m.v));
  $("#list").innerHTML = items.map(m => {
    const q = S.cart[m.id] || 0;
    return `<div class="item"><div><b>${esc(m.n)}${m.v ? '<span class="tag">V</span>' : ""}</b><small>${esc(m.i.join(", ")) || "—"}</small><div>${money(m.p)}</div></div>`
      + (q ? `<div class="qty"><button data-d="${m.id}" aria-label="Remove one">−</button>${q}<button data-a="${m.id}" aria-label="Add one">+</button></div>`
           : `<button class="add" data-a="${m.id}">Add</button>`) + `</div>`;
  }).join("") || "<p>No items match. Clear the filter to see the full menu.</p>";

  // Assistant panel: text + buttons built from the reply (same for mock and real API)
  const ai = $("#ai"), r = S.reply;
  if (r) {
    const ids = (r.item_ids || []).filter(byId);
    const btns = (r.options || []).map(o => `<button data-opt="${esc(o)}">${esc(o)}</button>`);
    if (ids.length) btns.push(`<button data-ids="${ids.join(",")}">Add ${ids.map(i => esc(byId(i).n)).join(" + ")} (${money(ids.reduce((a, i) => a + byId(i).p, 0))})</button>`);
    if (r.note) btns.push(`<button data-note="${esc(r.note)}">Add “${esc(r.note)}” to order</button>`);
    ai.hidden = false;
    ai.innerHTML = esc(r.reply) + (btns.length ? `<div class="btns">${btns.join("")}</div>` : "");
  } else ai.hidden = true;

  const bar = $("#bar");
  bar.hidden = !count();
  bar.innerHTML = `<span>View order (${count()})</span><span>${money(total())}</span>`;

  const rw = $("#rw"), c = S.cust;
  rw.hidden = !(c && c.code && c.expires > Date.now());
  if (!rw.hidden) rw.textContent = "Reward: " + c.code;
}

function modal(html) { const m = $("#modal"); m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; }
function closeModal() { $("#modal").hidden = true; }

function signupSheet() {
  const today = new Date().toISOString().slice(0, 10);
  modal(`<h2>${esc(CONFIG.restaurant.offer)}</h2><p>Sign up in 30 seconds to get your reward code, valid for ${CONFIG.restaurant.rewardDays} days.</p>
  <div class="two"><label class="field">First name<input id="f1" autocomplete="given-name"></label><label class="field">Last name<input id="f2" autocomplete="family-name"></label></div>
  <label class="field">Email<input id="f3" type="email" autocomplete="email"></label>
  <label class="field">Mobile number<input id="f4" type="tel" autocomplete="tel"></label>
  <label class="field">Birthday (cannot be changed later)<input id="f5" type="date" max="${today}"></label>
  <label class="chk"><input id="f6" type="checkbox"><span>Email me my birthday reward and offers. I can unsubscribe at any time.</span></label>
  <div class="err" id="err"></div>
  <button class="cta" id="go">Get my free dessert</button><button class="cta alt" id="skip">Just show the menu</button>`);
  $("#skip").onclick = closeModal;
  $("#go").onclick = async () => {
    const d = { first: $("#f1").value.trim(), last: $("#f2").value.trim(), email: $("#f3").value.trim(),
      phone: $("#f4").value.replace(/\s+/g, ""), dob: $("#f5").value, optin: $("#f6").checked, ref: S.ref };
    if (!d.first || !d.last) return $("#err").textContent = "Enter your first and last name.";
    if (!/^\S+@\S+\.\S+$/.test(d.email)) return $("#err").textContent = "Enter a valid email address.";
    if (!/^\+?\d{10,14}$/.test(d.phone)) return $("#err").textContent = "Enter a valid mobile number.";
    if (!d.dob) return $("#err").textContent = "Enter your birthday.";
    if (!d.optin) return $("#err").textContent = "Tick the box to receive your reward by email.";
    // EXTRA (OTP): if (CONFIG.features.otp) { await Services.sendOtp(d.phone); ...ask for code...; await Services.verifyOtp(d.phone, code); }
    const r = await Services.signup(d);
    if (r.existing) {
      modal(`<h2>You’re already registered</h2><p>This number has already received the welcome reward, so no new code was issued. Enjoy the menu.</p><button class="cta" id="ok">View menu</button>`);
      return $("#ok").onclick = closeModal;
    }
    S.cust = r.rec; render();
    modal(`<h2>Welcome, ${esc(r.rec.first)}</h2><p>Show this code to the cashier on your visit. It expires in ${CONFIG.restaurant.rewardDays} days.</p><div class="code">${esc(r.rec.code)}</div><button class="cta" id="ok">View menu</button>`);
    $("#ok").onclick = closeModal;
  };
}

function rewardSheet() {
  modal(`<h2>Your reward</h2><p>Show this code to the cashier before ${new Date(S.cust.expires).toLocaleDateString("en-GB")}.</p><div class="code">${esc(S.cust.code)}</div><button class="cta" id="ok">Close</button>`);
  $("#ok").onclick = closeModal;
}

function cartSheet() {
  const lines = Object.entries(S.cart).map(([i, q]) => `<div class="line"><span>${q} × ${esc(byId(+i).n)}</span><span>${money(byId(+i).p * q)}</span></div>`).join("");
  modal(`<h2>Your order</h2>${lines}<div class="line"><b>Total</b><b>${money(total())}</b></div>
  <label class="field" style="margin-top:12px">Special requests<textarea id="note" rows="2" maxlength="200">${esc(S.note || "")}</textarea></label>
  <button class="cta" id="online">Pay online</button><button class="cta alt" id="cash">Pay with cash at the till</button><button class="cta alt" id="back">Back to menu</button>`);
  $("#back").onclick = closeModal;
  const order = () => ({ items: S.cart, note: $("#note").value, total: total() });
  $("#online").onclick = async () => { await Services.payOnline(order()); done("Payment received", "Your order has been sent to the kitchen."); };
  $("#cash").onclick = async () => { const r = await Services.cashOrder(order()); done("Show this code at the till", "Pay the cashier to confirm your order.", r.code); };
}

function done(title, msg, code) {
  S.cart = {}; S.note = ""; render();
  modal(`<h2>${esc(title)}</h2><p>${esc(msg)}</p>${code ? `<div class="code">${esc(code)}</div>` : ""}
  <p>Enjoyed it? A quick Google review helps us a lot.</p>
  <a href="${esc(CONFIG.restaurant.reviewUrl)}" target="_blank" rel="noopener"><button class="cta" type="button">Write a review</button></a><button class="cta alt" id="no">Maybe later</button>`);
  $("#no").onclick = closeModal;
}
