import { useMemo, useState } from 'react';
import { Gift, Search } from 'lucide-react';
import { useUnwrapState } from '../../hooks/useUnwrapState';
import { Button } from '../ui/button';
import { Select, Input } from '../ui/input';
import { GiftWrap } from './GiftWrap';

export function WishlistWall({ roomId, participants, wishlists, imageUrls, currentParticipantId, canEdit, onEdit, onDelete }) {
  const [query, setQuery] = useState('');
  const [participantFilter, setParticipantFilter] = useState('all');
  const { isUnwrapped, open, wrap, unwrapAll, wrapAll } = useUnwrapState(roomId);
  const normalizedQuery = query.trim().toLowerCase();

  const participantsById = useMemo(
    () => Object.fromEntries(participants.map((p) => [p.id, p])),
    [participants],
  );

  const items = useMemo(() => {
    return wishlists
      .filter((item) => {
        const owner = participantsById[item.participant_id];
        if (!owner) return false;
        if (participantFilter !== 'all' && owner.id !== participantFilter) return false;
        if (!normalizedQuery) return true;
        return (
          owner.name.toLowerCase().includes(normalizedQuery) ||
          item.item_name.toLowerCase().includes(normalizedQuery) ||
          (item.description ?? '').toLowerCase().includes(normalizedQuery)
        );
      })
      .sort((a, b) => {
        const nameA = participantsById[a.participant_id].name.toLowerCase();
        const nameB = participantsById[b.participant_id].name.toLowerCase();
        return nameA.localeCompare(nameB) || a.created_at.localeCompare(b.created_at);
      });
  }, [wishlists, participantsById, participantFilter, normalizedQuery]);

  const hasAnyWishes = wishlists.length > 0;
  const openedCount = wishlists.filter((item) => isUnwrapped(item.id)).length;
  const allOpened = hasAnyWishes && openedCount === wishlists.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-forest/45" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by guest name or gift…"
            className="pl-10"
            aria-label="Search wishlists"
          />
        </div>
        <Select
          value={participantFilter}
          onChange={(event) => setParticipantFilter(event.target.value)}
          className="sm:w-56"
          aria-label="Filter by participant"
        >
          <option value="all">Everyone</option>
          {participants.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
      </div>

      {hasAnyWishes && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-forest/65">
            {openedCount === 0
              ? 'Tap a gift to open it.'
              : `You've opened ${openedCount} of ${wishlists.length} ${wishlists.length === 1 ? 'gift' : 'gifts'}.`}
          </p>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => unwrapAll(wishlists.map((w) => w.id))} disabled={allOpened}>
              Unwrap all
            </Button>
            <Button size="sm" variant="ghost" onClick={wrapAll} disabled={openedCount === 0}>
              Wrap all
            </Button>
          </div>
        </div>
      )}

      {!hasAnyWishes && (
        <div className="animate-fade-up rounded-3xl border border-dashed border-forest/25 bg-white/60 px-6 py-14 text-center">
          <Gift size={40} className="mx-auto text-gold" strokeWidth={1.5} />
          <h3 className="mt-4 font-display text-xl font-semibold text-forest">The wish wall is still empty</h3>
          <p className="mt-1 text-sm text-forest/65">Be the first to share a gift you'd love to find under the tree.</p>
        </div>
      )}

      {hasAnyWishes && items.length === 0 && (
        <p className="rounded-3xl border border-dashed border-forest/25 px-6 py-10 text-center text-sm text-forest/65">
          No wishes match your search. Try a different name or gift.
        </p>
      )}

      {items.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const owner = participantsById[item.participant_id];
            return (
              <GiftWrap
                key={item.id}
                item={item}
                ownerName={owner.name}
                imageUrl={item.image_path ? imageUrls[item.image_path] : null}
                open={isUnwrapped(item.id)}
                onOpen={open}
                onWrap={wrap}
                canEdit={canEdit && item.participant_id === currentParticipantId}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
