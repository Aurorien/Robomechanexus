// Content-Security-Policy: only allow resources from our own origin.
// The built frontend (Vite) loads its JS, CSS, images and fonts from /assets
// and calls the API on the same origin, so 'self' covers everything.
// If you add a CDN, external font or third-party API, allow it here.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'" // no embedding in iframes (clickjacking)
].join('; ');

export function securityHeaders(req, res, next) {
  res.setHeader('Content-Security-Policy', CSP);
  // Stop browsers from guessing content types (e.g. treating JSON as HTML).
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
}
