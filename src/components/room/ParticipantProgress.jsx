import { PartyPopper, Hourglass } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';

export function ParticipantProgress({ summary }) {
  const { count, max, isFull, isClosed, isDrawCompleted, canDraw, missingWishlists } = summary;
  const waitingOn = missingWishlists.length;

  let headline;
  let detail;
  if (isClosed) {
    headline = 'Room closed';
    detail = 'This room is no longer accepting guests.';
  } else if (isDrawCompleted) {
    headline = 'The draw is complete!';
    detail = 'Every participant can now privately reveal their recipient.';
  } else if (canDraw) {
    headline = 'Room is full! Everyone is here.';
    detail = 'Let the Christmas magic begin! The organizer can start the draw now.';
  } else if (isFull) {
    headline = 'Room is full! Everyone is here.';
    detail = `Waiting for wishlists from ${waitingOn} ${waitingOn === 1 ? 'person' : 'people'} before the draw.`;
  } else {
    headline = 'Waiting for participants...';
    detail = `${count} out of ${max} participants have joined.`;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          {isFull ? <PartyPopper size={20} className="text-christmas" /> : <Hourglass size={20} className="text-gold" />}
          {headline}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Progress value={count} max={max} />
        <p className="text-sm text-forest/75">{detail}</p>
      </CardContent>
    </Card>
  );
}
