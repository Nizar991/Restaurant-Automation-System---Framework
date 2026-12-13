/* =====================================================================
   config.js — the ONLY file that changes per client (restaurant).
   Multi-restaurant: later, load this from your backend using the id in
   the QR link (e.g. https://yourapp.com/?r=demo-kitchen).
   ===================================================================== */
const CONFIG = {
  useMock: true,                         // true = free demo (browser only). false = call your backend.
  apiBase: "http://localhost:3000/api",  // EXTRA: your backend URL (see backend/README.md)

  features: {
    otp: false,        // EXTRA (paid/limited): SMS phone verification before signup. See Services.sendOtp
    payments: false,   // EXTRA (fees): real online payment. See Services.payOnline
  },

  restaurant: {
    id: "demo-kitchen",
    name: "Demo Kitchen",
    brand: "#0f766e",
    offer: "Free dessert on your next visit",
    rewardDays: 14,
    reviewUrl: "https://search.google.com/local/writereview?placeid=YOUR_PLACE_ID",
  },

  cats: ["Burgers", "Pizza", "Sides", "Drinks", "Desserts"],

  // v = vegetarian (1/0), i = ingredients (used for filters and allergen info)
  menu: [
    { id: 1,  c: "Burgers",  n: "Classic Beef Burger",  p: 8.5,  v: 0, i: ["beef", "onion", "cheese"] },
    { id: 2,  c: "Burgers",  n: "Veggie Burger",        p: 7.9,  v: 1, i: ["bean patty", "lettuce"] },
    { id: 3,  c: "Burgers",  n: "Spicy Chicken Burger", p: 8.9,  v: 0, i: ["chicken", "chilli", "onion"] },
    { id: 4,  c: "Pizza",    n: "Margherita",           p: 9,    v: 1, i: ["tomato", "mozzarella", "basil"] },
    { id: 5,  c: "Pizza",    n: "Pepperoni",            p: 10.5, v: 0, i: ["pepperoni", "mozzarella"] },
    { id: 6,  c: "Pizza",    n: "Garden Veg",           p: 10,   v: 1, i: ["peppers", "onion", "mushroom"] },
    { id: 7,  c: "Sides",    n: "Fries",                p: 3.5,  v: 1, i: ["potato"] },
    { id: 8,  c: "Sides",    n: "Onion Rings",          p: 4,    v: 1, i: ["onion", "batter"] },
    { id: 9,  c: "Drinks",   n: "Cola",                 p: 2.2,  v: 1, i: [] },
    { id: 10, c: "Drinks",   n: "Mango Lassi",          p: 3.4,  v: 1, i: ["mango", "yoghurt"] },
    { id: 11, c: "Desserts", n: "Chocolate Brownie",    p: 4.5,  v: 1, i: ["chocolate", "egg"] },
    { id: 12, c: "Desserts", n: "Cheesecake",           p: 4.9,  v: 1, i: ["cream cheese"] },
  ],
};
