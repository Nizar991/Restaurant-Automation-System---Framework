/* utils.js — small helpers shared by every page. */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => "£" + n.toFixed(2);
const rand = n => Math.random().toString(36).slice(2, 2 + n).toUpperCase();
const byId = id => CONFIG.menu.find(m => m.id === id);
