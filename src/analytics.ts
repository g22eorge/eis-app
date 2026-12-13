// Visitor numbers, through Umami Cloud (cloud.umami.is). It sets no cookies.
//
// Counts page views and the taps that matter: repair bookings, WhatsApp, calls,
// emails, the company profile and sent contact forms. No names, numbers or
// message text are sent. It runs on the live site only, so previews, the backup
// copy and local work never add to the figures.

const WEBSITE_ID = "fb325a4e-ac45-411e-9561-9e8e3be545a1"; // Umami > Settings > Websites. Not a secret. Blank = off.
const LIVE_HOSTS = ["www.eagleinfosolutions.com", "eagleinfosolutions.com"];

declare global {
  interface Window { umami?: { track: (event: string) => unknown } }
}

export function trackEvent(name: string) {
  try { window.umami?.track(name); } catch { /* counting must never break the page */ }
}

function linkEvent(href: string): string | null {
  if (href.startsWith("tel:")) return "Call";
  if (href.startsWith("mailto:")) return "Email";
  let url: URL;
  try { url = new URL(href, window.location.href); } catch { return null; }
  if (url.hostname === "care.eagleinfosolutions.com") return url.pathname.startsWith("/status") ? "Track a repair" : "Book a repair";
  if (url.hostname === "api.whatsapp.com" || url.hostname === "wa.me") return "WhatsApp";
  if (/company[-_]profile/i.test(url.pathname)) return "Company profile";
  return null;
}

export function startAnalytics() {
  if (!WEBSITE_ID || !LIVE_HOSTS.includes(window.location.hostname)) return;
  const script = document.createElement("script");
  script.src = "https://cloud.umami.is/script.js";
  script.defer = true;
  script.dataset.websiteId = WEBSITE_ID;
  document.head.appendChild(script);
  // One listener covers every link, including ones added to the page later.
  document.addEventListener("click", e => {
    const link = e.target instanceof Element ? e.target.closest("a[href]") : null;
    const name = link && linkEvent(link.getAttribute("href") || "");
    if (name) trackEvent(name);
  }, true);
}
