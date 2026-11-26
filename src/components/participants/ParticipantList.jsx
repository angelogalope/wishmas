import { Check, Crown } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { ParticipantAvatar } from './ParticipantAvatar';

export function ParticipantList({ room, participants, wishlists, currentParticipantId }) {
  const wishCounts = wishlists.reduce((counts, item) => {
    counts[item.participant_id] = (counts[item.participant_id] ?? 0) + 1;
    return counts;
  }, {});

  return (
    <Card>
      <CardHeader>
        <CardTitle>Guests</CardTitle>
        <CardDescription>Everyone who has joined this room.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {participants.map((participant) => {
            const wishCount = wishCounts[participant.id] ?? 0;
            const isOrganizer = participant.user_id === room.organizer_id;
            const isMe = participant.id === currentParticipantId;

            return (
              <li key={participant.id} className="flex items-center gap-3">
                <ParticipantAvatar name={participant.name} seed={participant.id} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-forest">
                    {participant.name}
                    {isMe && <span className="ml-1.5 text-xs font-medium text-forest/55">(you)</span>}
                  </p>
                  {isOrganizer && (
                    <Badge tone="red" className="mt-0.5">
                      <Crown size={11} /> Organizer
                    </Badge>
                  )}
                </div>
                {wishCount > 0 ? (
                  <Badge tone="green">
                    <Check size={11} /> {wishCount} {wishCount === 1 ? 'wish' : 'wishes'}
                  </Badge>
                ) : (
                  <Badge tone="muted">No wishes yet</Badge>
                )}
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
