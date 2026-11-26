import { CalendarDays, Crown, Users, Wallet } from 'lucide-react';
import { formatEventDate } from '../../lib/utils';
import { Badge } from '../ui/badge';
import { Card } from '../ui/card';
import { CopyButton } from './CopyButton';
import { RoomStatusBadge } from './RoomStatusBadge';

export function RoomHeader({ room, summary, isOrganizer }) {
  return (
    <Card className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-christmas via-gold to-forest" />

      <div className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <RoomStatusBadge status={room.status} />
            {isOrganizer && (
              <Badge tone="red">
                <Crown size={12} /> You're the organizer
              </Badge>
            )}
          </div>
          <h1 className="break-words font-display text-3xl font-bold text-forest sm:text-4xl">
            {room.room_name}
          </h1>
          {room.description && <p className="max-w-2xl text-forest/75">{room.description}</p>}
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-forest/75">
            {room.event_date && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={16} /> {formatEventDate(room.event_date)}
              </span>
            )}
            {room.gift_budget && (
              <span className="inline-flex items-center gap-1.5">
                <Wallet size={16} /> Budget: {room.gift_budget}
              </span>
            )}
          </div>
        </div>

        <div className="grid w-full shrink-0 gap-3 sm:grid-cols-3 lg:w-auto lg:min-w-[340px] lg:grid-cols-1">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-forest/60">Room code</p>
              <p className="font-mono text-2xl font-bold tracking-[0.2em] text-forest">{room.room_code}</p>
            </div>
            <CopyButton value={room.room_code} label="Copy" copiedLabel="Copied" />
          </div>
          <div className="rounded-2xl bg-cream px-4 py-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest/60">
              <Users size={13} /> Participants
            </p>
            <p className="text-2xl font-bold text-forest">
              {summary.count} <span className="text-base font-medium text-forest/60">/ {summary.max}</span>
            </p>
          </div>
          <div className="rounded-2xl bg-cream px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-forest/60">Remaining slots</p>
            <p className="text-2xl font-bold text-forest">{summary.remaining}</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
