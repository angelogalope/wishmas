/**
 * @typedef {'LOW' | 'MEDIUM' | 'HIGH'} Priority
 *
 * @typedef {Object} WishlistItem
 * @property {string} id
 * @property {string} participant_id
 * @property {string} item_name
 * @property {string | null} description
 * @property {string | null} image_path
 * @property {number | null} estimated_price
 * @property {string | null} product_url
 * @property {Priority} priority
 * @property {string} created_at
 * @property {string} updated_at
 */

export const STORAGE_BUCKET = 'wishlists';
export const SIGNED_URL_TTL_SECONDS = 60 * 60;

export const IMAGE_RULES = {
  maxBytes: 5 * 1024 * 1024,
  mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  extensions: { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' },
  maxDimension: 1600,
  quality: 0.85,
};

export const PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
];

export const PRIORITY_LABELS = Object.fromEntries(
  PRIORITY_OPTIONS.map((option) => [option.value, option.label]),
);
