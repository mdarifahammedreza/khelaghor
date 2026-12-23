// Full page load instead of client-side navigation. Used only right after login, register and logout.
// Why: the Next.js client router may have cached "/dashboard -> /login" from before the cookie existed.
// A real request makes proxy.ts read the new cookie, and it throws away the previous user's cached pages.
export function hardNavigate(path: string) {
  window.location.assign(path);
}

// Leave our site for the SSLCommerz hosted payment page. The URL comes from our own server.
export function goToPaymentPage(url: string) {
  window.location.assign(url);
}
