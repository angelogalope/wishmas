import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, DoorOpen } from 'lucide-react';
import { getErrorMessage } from '../lib/errors';
import { joinRoom } from '../services/roomService';
import { PARTICIPANT_NAME_MAX_LENGTH } from '../types/participant';
import { Alert } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Field, Input } from '../components/ui/input';

const ROOM_CODE_PATTERN = /^[A-Z2-9]{6}$/;

export function JoinRoomPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [roomCode, setRoomCode] = useState(() => (params.get('code') ?? '').toUpperCase().slice(0, 6));
  const [name, setName] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError(null);

    const code = roomCode.trim().toUpperCase();
    const participantName = name.trim();
    const nextErrors = {};

    if (!ROOM_CODE_PATTERN.test(code)) {
      nextErrors.roomCode = 'Room codes are 6 letters or numbers, like XMAS26.';
    }
    if (!participantName) {
      nextErrors.name = 'Enter a name or codename.';
    } else if (participantName.length > PARTICIPANT_NAME_MAX_LENGTH) {
      nextErrors.name = `Keep it under ${PARTICIPANT_NAME_MAX_LENGTH} characters.`;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      const result = await joinRoom(code, participantName);
      navigate(`/room/${result.out_room_id}`);
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'We could not join this room. Please try again.'));
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest/70 hover:text-forest">
        <ArrowLeft size={16} /> Back home
      </Link>

      <Card className="animate-fade-up mt-5">
        <CardHeader className="p-8 pb-4">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-christmas">
            <DoorOpen size={22} />
          </div>
          <CardTitle className="text-3xl">Join a room</CardTitle>
          <CardDescription className="text-base">
            Enter the code your organizer shared and pick a name the others will recognise.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8 pt-4">
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            <Field label="Room code" htmlFor="roomCode" error={errors.roomCode}>
              <Input
                id="roomCode"
                value={roomCode}
                onChange={(event) => setRoomCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))}
                placeholder="XMAS26"
                autoComplete="off"
                autoCapitalize="characters"
                className="font-mono text-lg tracking-[0.2em] uppercase"
                required
              />
            </Field>

            <Field label="Your name or codename" htmlFor="participantName" error={errors.name}>
              <Input
                id="participantName"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Jamie"
                maxLength={PARTICIPANT_NAME_MAX_LENGTH}
                required
              />
            </Field>

            {submitError && <Alert tone="error">{submitError}</Alert>}

            <Button type="submit" variant="christmas" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'Joining…' : 'Join room'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
