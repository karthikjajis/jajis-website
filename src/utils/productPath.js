// Product pages live at /product/<short-name> (e.g. /product/jajis-rosemary-hair-growth-gel).
// Old number links (/product/31) still work: Vercel redirects them, and the page itself switches to the short name.
export const productPath = (p) => `/product/${(p && (p.slug || p.id)) ?? ""}`;
