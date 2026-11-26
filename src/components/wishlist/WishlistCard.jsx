import { ExternalLink, Gift, Pencil, Trash2 } from 'lucide-react';
import { formatPrice } from '../../lib/utils';
import { PRIORITY_LABELS } from '../../types/wishlist';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

const PRIORITY_TONE = { LOW: 'muted', MEDIUM: 'gold', HIGH: 'red' };

export function WishlistCard({ item, imageUrl, ownerName, canEdit = false, onEdit, onDelete }) {
  const price = formatPrice(item.estimated_price);

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-forest/10 bg-white shadow-[0_8px_30px_rgba(22,75,53,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(22,75,53,0.14)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-cream">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={item.item_name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gold">
            <Gift size={44} strokeWidth={1.5} />
          </div>
        )}
        <Badge tone={PRIORITY_TONE[item.priority]} className="absolute left-3 top-3 shadow-sm">
          {PRIORITY_LABELS[item.priority]} priority
        </Badge>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        {ownerName && (
          <p className="text-xs font-semibold uppercase tracking-wider text-christmas">{ownerName}</p>
        )}
        <h4 className="font-display text-lg font-semibold leading-snug text-forest">{item.item_name}</h4>
        {item.description && <p className="line-clamp-3 text-sm text-forest/70">{item.description}</p>}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
          {price ? (
            <span className="rounded-full bg-gold/20 px-3 py-1 text-sm font-semibold text-amber-900">{price}</span>
          ) : (
            <span />
          )}
          {item.product_url && (
            <a
              href={item.product_url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex items-center gap-1 text-sm font-semibold text-forest underline-offset-4 hover:underline"
            >
              View product <ExternalLink size={14} />
            </a>
          )}
        </div>

        {canEdit && (
          <div className="flex gap-2 border-t border-forest/10 pt-3">
            <Button size="sm" variant="outline" onClick={() => onEdit?.(item)}>
              <Pencil size={14} /> Edit
            </Button>
            <Button size="sm" variant="danger" onClick={() => onDelete?.(item)}>
              <Trash2 size={14} /> Delete
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}
