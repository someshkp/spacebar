const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const sent = new Set();

// Sends an unexpected browser error to the Spacebar logs. Repeats are dropped, and it never throws.
export function reportError(error) {
  try {
    const message = String(error?.message || error || "").slice(0, 500);
    // Errors with a status are answers from our API, which logs them itself.
    if (!message || error?.status || error?.name === "AbortError" || sent.has(message) || sent.size >= 5) return;
    sent.add(message);
    fetch(`${API_URL}/api/client-errors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, stack: String(error?.stack || "").slice(0, 4000), page: window.location.pathname }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}
