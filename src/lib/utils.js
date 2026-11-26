import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

const AVATAR_COLORS = [
  'bg-christmas',
  'bg-forest',
  'bg-amber-700',
  'bg-sky-700',
  'bg-violet-700',
  'bg-teal-700',
  'bg-rose-700',
  'bg-emerald-700',
];

export function avatarColor(seed = '') {
  let hash = 0;
  for (const char of seed) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function formatPrice(value) {
  if (value === null || value === undefined || value === '') return null;
  return `$${Number(value).toFixed(2)}`;
}

export function formatEventDate(dateString) {
  if (!dateString) return null;
  return new Date(`${dateString}T00:00:00`).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}
