# Restaurant App (free front-end version)

QR menu, signup reward, menu-only AI assistant with chat memory, cart, online/cash checkout and a demo cashier page.
Runs in the browser with mock services. No cost, no API keys.

## Run in VS Code
1. Open this folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` → *Open with Live Server*.
4. Open `cashier.html` in a second tab on the same address (they share data).

## Test the full flow
1. Sign up (popup) → you get a reward code. Sign up again with the same phone → no second offer.
2. Try the chat: `vegetarian` → `combo` → `burgers`; `no onions`; `spicy`; `what time is it` (refused).
3. Add items → View order → *Pay with cash* → copy the code into `cashier.html` → order accepted.
4. Enter your reward code (FD-…) in the cashier → reward redeemed, code disappears from the customer's badge, a bring-a-friend email is queued (30-minute delay).
5. To reset the demo: browser DevTools → Application → Local Storage → clear.

## Files
| File | Purpose | Changes per client? |
|---|---|---|
| `js/config.js` | Name, colour, offer, menu, feature flags | **Yes, only this** |
| `js/services.js` | All outside connections (signup, orders, payment, OTP, email) | When going live |
| `js/ai.js` | Assistant + chat memory (mock inside) | When connecting AI |
| `js/ui.js` | Screens and popups | Design changes |
| `js/app.js` | Start-up and click handling | Rarely |
| `js/cashier.js`, `cashier.html` | Demo cashier portal | When going live |
| `backend/README.md` | Plan for the server (not built yet) | — |

## Going commercial: where each extra connects
| Extra | Location | Cost |
|---|---|---|
| Real AI (Gemini / OpenAI / Claude) | `ai.js` (set `useMock:false`) + backend `/ai` | Low per chat |
| Phone verification (OTP) | `services.js` `sendOtp/verifyOtp`, `ui.js` signup | Paid/limited |
| Online payments | `services.js` `payOnline`, `config.js` `features.payments` | Processor fees |
| Emails (birthday, reminder, friend) | Backend scheduler; `services.js` `queueEmail` shows the plan | Free tier, then low |
| Device token | `services.js` `currentCustomer` (REAL: cookie via `/me`) | Free |
| Referral link | `app.js` reads `?ref=`; backend issues and rewards on redemption | Free |
| Cashier login | `cashier.html` (add staff login) | Free |

## Rules kept from the design
Birthday cannot be changed (no edit screen exists; enforce in the backend too). One signup per phone number, per restaurant. Reward codes expire after 14 days and are removed once redeemed. Emails need the opt-in checkbox and an unsubscribe link.

## Upload to GitHub
```
git init
git add .
git commit -m "Restaurant app frame"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```
Optional: GitHub Pages (Settings → Pages) hosts this front-end for free.
