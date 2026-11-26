import { useState } from 'react';
import { Check, Circle, Shuffle } from 'lucide-react';
import { getErrorMessage } from '../../lib/errors';
import { Alert } from '../ui/alert';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Dialog } from '../ui/dialog';

export function DrawPanel({ summary, onStart }) {
  const [open, setOpen] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState(null);

  const missingNames = summary.missingWishlists.map((p) => p.name).join(', ');
  const checks = [
    {
      label: `Room is exactly full (${summary.count} / ${summary.max})`,
      ok: summary.count === summary.max,
    },
    {
      label: summary.missingWishlists.length
        ? `Waiting for at least one wish from: ${missingNames}`
        : 'Everyone has added at least one wish',
      ok: summary.missingWishlists.length === 0,
    },
    {
      label: 'Draw has not been run yet',
      ok: !summary.isDrawCompleted,
    },
  ];

  async function handleStart() {
    setStarting(true);
    setError(null);
    try {
      await onStart();
      setOpen(false);
    } catch (err) {
      setError(getErrorMessage(err, 'The draw could not start. Please try again.'));
    } finally {
      setStarting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shuffle size={20} className="text-christmas" /> Secret Santa draw
        </CardTitle>
        <CardDescription>
          The draw unlocks when the room is exactly full and everyone has added a wish.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <ul className="space-y-2.5">
          {checks.map((check) => (
            <li key={check.label} className="flex items-start gap-2.5 text-sm text-forest/85">
              {check.ok ? (
                <Check size={16} className="mt-0.5 shrink-0 text-emerald-600" />
              ) : (
                <Circle size={16} className="mt-0.5 shrink-0 text-forest/35" />
              )}
              <span>{check.label}</span>
            </li>
          ))}
        </ul>

        {summary.isDrawCompleted ? (
          <Badge tone="red">Assignments are locked in and private</Badge>
        ) : (
          <Button variant="christmas" className="w-full" disabled={!summary.canDraw} onClick={() => setOpen(true)}>
            <Shuffle size={16} /> Start Secret Santa draw
          </Button>
        )}
      </CardContent>

      <Dialog
        open={open}
        onClose={() => !starting && setOpen(false)}
        title="Start the Secret Santa draw?"
        description="Assignments are randomly generated and locked once the draw starts. Nobody can join or change their wishlist afterwards, and each person will only see their own recipient."
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={starting}>
              Not yet
            </Button>
            <Button variant="christmas" onClick={handleStart} disabled={starting}>
              {starting ? 'Drawing names…' : 'Yes, start the draw'}
            </Button>
          </>
        }
      >
        {error && <Alert tone="error">{error}</Alert>}
      </Dialog>
    </Card>
  );
}
