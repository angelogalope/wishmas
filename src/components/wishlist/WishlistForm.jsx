import { useState } from 'react';
import { Save } from 'lucide-react';
import { getErrorMessage } from '../../lib/errors';
import { createWishlistItem, updateWishlistItem } from '../../services/wishlistService';
import { PRIORITY_OPTIONS } from '../../types/wishlist';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';
import { Field, Input, Select, Textarea } from '../ui/input';
import { ImageUploader } from './ImageUploader';

function isValidUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function WishlistForm({ roomId, participantId, item, existingImageUrl, onSaved, onCancel }) {
  const isEdit = Boolean(item);
  const [values, setValues] = useState({
    itemName: item?.item_name ?? '',
    description: item?.description ?? '',
    estimatedPrice: item?.estimated_price ?? '',
    productUrl: item?.product_url ?? '',
    priority: item?.priority ?? 'MEDIUM',
  });
  const [imageFile, setImageFile] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [saving, setSaving] = useState(false);

  function handleChange(field) {
    return (event) => setValues((current) => ({ ...current, [field]: event.target.value }));
  }

  function validate() {
    const next = {};
    const name = values.itemName.trim();
    const price = Number(values.estimatedPrice);
    const url = values.productUrl.trim();

    if (!name) next.itemName = 'Please give your wish a name.';
    else if (name.length > 120) next.itemName = 'Keep the name under 120 characters.';

    if (values.description.length > 1000) next.description = 'Keep the description under 1000 characters.';

    if (values.estimatedPrice !== '' && (!Number.isFinite(price) || price < 0 || price > 100000)) {
      next.estimatedPrice = 'Enter a price between 0 and 100,000.';
    }

    if (url && (url.length > 500 || !isValidUrl(url))) {
      next.productUrl = 'Please enter a full link starting with https://';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setSaving(true);
    try {
      if (isEdit) {
        await updateWishlistItem({ item, roomId, values, imageFile, removeCurrentImage: removeImage });
      } else {
        await createWishlistItem({ roomId, participantId, values, imageFile });
      }
      onSaved?.();
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'We could not save this wish. Please try again.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Gift name" htmlFor="itemName" error={errors.itemName} className="sm:col-span-2">
          <Input
            id="itemName"
            value={values.itemName}
            onChange={handleChange('itemName')}
            placeholder="Wireless headphones"
            maxLength={120}
            required
          />
        </Field>

        <Field label="Description" htmlFor="description" error={errors.description} hint="Colour, size, or any details that help." className="sm:col-span-2">
          <Textarea
            id="description"
            rows={3}
            value={values.description}
            onChange={handleChange('description')}
            maxLength={1000}
            placeholder="Over-ear, noise cancelling, in black"
          />
        </Field>

        <Field label="Estimated price" htmlFor="estimatedPrice" error={errors.estimatedPrice} hint="Optional.">
          <Input
            id="estimatedPrice"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={values.estimatedPrice}
            onChange={handleChange('estimatedPrice')}
            placeholder="49.99"
          />
        </Field>

        <Field label="Priority" htmlFor="priority">
          <Select id="priority" value={values.priority} onChange={handleChange('priority')}>
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Product link" htmlFor="productUrl" error={errors.productUrl} hint="Optional. Must start with https://" className="sm:col-span-2">
          <Input
            id="productUrl"
            type="url"
            value={values.productUrl}
            onChange={handleChange('productUrl')}
            placeholder="https://example.com/product"
            maxLength={500}
          />
        </Field>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-forest">Reference image</p>
        <ImageUploader
          file={imageFile}
          onFileChange={setImageFile}
          existingUrl={existingImageUrl}
          removeExisting={removeImage}
          onRemoveExistingChange={setRemoveImage}
        />
      </div>

      {submitError && <Alert tone="error">{submitError}</Alert>}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" variant="christmas" disabled={saving}>
          <Save size={16} /> {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add to wishlist'}
        </Button>
      </div>
    </form>
  );
}
