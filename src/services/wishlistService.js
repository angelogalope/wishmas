import { ensureSession } from '../lib/session';
import { supabase } from '../lib/supabase';
import { optimizeImage, validateImageFile } from '../lib/imageUtils';
import { randomId } from '../lib/ids';
import { TABLES } from '../types/database';
import { IMAGE_RULES, SIGNED_URL_TTL_SECONDS, STORAGE_BUCKET } from '../types/wishlist';

const storage = () => supabase.storage.from(STORAGE_BUCKET);

export async function fetchWishlists(participantIds) {
  if (!participantIds.length) return [];
  await ensureSession();
  const { data, error } = await supabase
    .from(TABLES.WISHLISTS)
    .select('*')
    .in('participant_id', participantIds)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data;
}

/** @returns {Promise<Record<string, string>>} map of storage path to signed URL */
export async function getImageUrls(paths) {
  const unique = [...new Set(paths.filter(Boolean))];
  if (!unique.length) return {};
  await ensureSession();
  const { data, error } = await storage().createSignedUrls(unique, SIGNED_URL_TTL_SECONDS);
  if (error) throw error;
  return Object.fromEntries(
    data.filter((entry) => entry.signedUrl).map((entry) => [entry.path, entry.signedUrl]),
  );
}

async function uploadImage(roomId, participantId, file) {
  const problem = validateImageFile(file);
  if (problem) throw new Error(problem);

  const optimized = await optimizeImage(file);
  const extension = IMAGE_RULES.extensions[optimized.type];
  const path = `${roomId}/${participantId}/${randomId()}.${extension}`;

  const { error } = await storage().upload(path, optimized, {
    contentType: optimized.type,
    cacheControl: '3600',
    upsert: false,
  });
  if (error) throw error;
  return path;
}

async function removeImage(path) {
  if (path) await storage().remove([path]);
}

function toRow(values, imagePath) {
  const hasPrice = values.estimatedPrice !== '' && values.estimatedPrice != null;
  return {
    item_name: values.itemName.trim(),
    description: values.description.trim() || null,
    estimated_price: hasPrice ? Number(values.estimatedPrice) : null,
    product_url: values.productUrl.trim() || null,
    priority: values.priority,
    image_path: imagePath,
  };
}

export async function createWishlistItem({ roomId, participantId, values, imageFile }) {
  await ensureSession();
  const imagePath = imageFile ? await uploadImage(roomId, participantId, imageFile) : null;

  const { error } = await supabase
    .from(TABLES.WISHLISTS)
    .insert({ participant_id: participantId, ...toRow(values, imagePath) });

  if (error) {
    await removeImage(imagePath).catch(() => {});
    throw error;
  }
}

export async function updateWishlistItem({ item, roomId, values, imageFile, removeCurrentImage }) {
  await ensureSession();
  const newPath = imageFile ? await uploadImage(roomId, item.participant_id, imageFile) : null;
  const imagePath = newPath ?? (removeCurrentImage ? null : item.image_path);

  const { error } = await supabase
    .from(TABLES.WISHLISTS)
    .update(toRow(values, imagePath))
    .eq('id', item.id);

  if (error) {
    await removeImage(newPath).catch(() => {});
    throw error;
  }

  if (item.image_path && item.image_path !== imagePath) {
    await removeImage(item.image_path).catch(() => {});
  }
}

export async function deleteWishlistItem(item) {
  await ensureSession();
  const { error } = await supabase.from(TABLES.WISHLISTS).delete().eq('id', item.id);
  if (error) throw error;
  await removeImage(item.image_path).catch(() => {});
}
