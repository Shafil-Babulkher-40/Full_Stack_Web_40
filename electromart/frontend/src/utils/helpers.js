// Format a number as Indian Rupees, e.g. 2799 -> ₹2,799
export const formatPrice = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

// Price the customer actually pays
export const getFinalPrice = (p) =>
  p.discountPrice > 0 && p.discountPrice < p.price ? p.discountPrice : p.price;

export const getDiscountPercent = (p) =>
  p.discountPrice > 0 && p.discountPrice < p.price
    ? Math.round(((p.price - p.discountPrice) / p.price) * 100)
    : 0;

// If an image fails to load, show a simple placeholder instead
export const FALLBACK_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'><rect width='600' height='600' fill='#EEF2F8'/><text x='300' y='330' font-size='160' text-anchor='middle'>⚡</text></svg>"
  );

export const onImageError = (e) => {
  e.currentTarget.onerror = null;
  e.currentTarget.src = FALLBACK_IMAGE;
};

export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const phoneRegex = /^[6-9]\d{9}$/;
export const pincodeRegex = /^\d{6}$/;
