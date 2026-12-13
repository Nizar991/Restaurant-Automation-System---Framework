# Backend plan (not built yet)

Everything marked REAL in `js/services.js` and `js/ai.js` calls these endpoints. Suggested free start: Node.js + Express, Supabase (database), Brevo or Resend (email), Gemini or Groq (AI).

## Endpoints
| Endpoint | Job |
|---|---|
| `POST /api/signup` | Check phone is new for this restaurant, create customer, issue 14-day code, set device-token cookie. Ignore any attempt to change the birthday later. |
| `GET /api/me` | Read the device-token cookie, return the customer or null |
| `POST /api/otp/send`, `/otp/verify` | EXTRA: SMS verification |
| `POST /api/ai` | Chat. Receives `message` + last 10 `history` messages, returns the JSON format in `js/ai.js` |
| `POST /api/orders/cash` | Save order, return cash code |
| `POST /api/pay/checkout` | EXTRA: create Stripe Checkout session |
| `POST /api/cashier/redeem` | Cashier only: redeem order or reward code, queue the bring-a-friend email |

## Tables
`restaurants`, `menu_items`, `customers` (unique on restaurant_id + phone; birthday write-once), `rewards` (code, type, expires_at, redeemed_at), `orders`, `emails_sent`, `referrals`.

## Email jobs
- **Daily timer:** birthday reward the day before; reminder 7 days after if unredeemed. Birthday reward only for accounts older than 30 days.
- **Event:** bring-a-friend, 30 minutes after redemption.
- Log every send in `emails_sent` to avoid duplicates. Unsubscribe link in every email.

## AI system prompt (starting point)
```
You are the menu assistant for {restaurant}. Answer only about this menu.
Use only the items provided below. Reply with JSON only:
{"intent":"menu"|"off_topic","reply":"...","options":[],"item_ids":[],"filters":{},"note":""}
For anything unrelated to the menu, return intent "off_topic".
Never claim an item is allergen-free; say to confirm with staff.
MENU: {menu_json}
```
Server rules: pass the menu in every request, validate every `item_ids` entry exists, replace the reply of any `off_topic` intent with a fixed refusal, keep the last 10 messages per chat, keep API keys in `.env` (never in the browser).

## Referral
Issue a unique link when a reward is redeemed. The friend signs up through it (same phone rule). Release both rewards only when the friend redeems. Cap referrals per user.
