/** Shop settings: loaded from /shop.json (editable by staff via /admin.html), merged over safe defaults. */
export const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const DEFAULTS = {
  flavorOfDay: null, soldOut: [], announcement: { fr: '', en: '' }, address: '', mapsUrl: '', phone: '', email: '', whatsapp: '',
  timezone: 'Europe/Paris', hours: {}, instagram: { url: '', handle: '' }, photos: [],
  loyalty: { enabled: true, every: 10, pin: '1234', url: '' }, requests: { endpoint: '', email: '', whatsapp: '' },
};
const merge = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' ? merge(a[k], b[k]) : b[k]; return o; };
export async function loadShop() {
  let data = {};
  try { const r = await fetch(import.meta.env.BASE_URL + 'shop.json', { cache: 'no-cache' }); if (r.ok) data = await r.json(); } catch {}
  return merge(DEFAULTS, data);
}
const toMin = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + (m || 0); };
/** Current status in the shop's timezone: { open, closeAt } or { open:false, next:{ dayOffset, day, at } } or null if no hours. */
export function openStatus(shop, now = new Date()) {
  const hrs = shop.hours || {}; if (!DAYS.some(d => hrs[d])) return null;
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: shop.timezone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, x.value]));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), mins = +p.hour * 60 + +p.minute;
  const today = hrs[DAYS[day]];
  if (today && mins >= toMin(today[0]) && mins < toMin(today[1])) return { open: true, closeAt: today[1] };
  if (today && mins < toMin(today[0])) return { open: false, next: { dayOffset: 0, day, at: today[0] } };
  for (let i = 1; i <= 7; i++) { const d = (day + i) % 7; if (hrs[DAYS[d]]) return { open: false, next: { dayOffset: i, day: d, at: hrs[DAYS[d]][0] } }; }
  return null;
}
