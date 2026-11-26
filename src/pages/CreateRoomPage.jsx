import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, PartyPopper } from 'lucide-react';
import { getErrorMessage } from '../lib/errors';
import { createRoom } from '../services/roomService';
import { CAPACITY } from '../types/room';
import { PARTICIPANT_NAME_MAX_LENGTH } from '../types/participant';
import { Alert } from '../components/ui/alert';
import { Button, buttonVariants } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { RoomFields } from '../components/room/RoomFields';

const INITIAL_VALUES = {
  roomName: '',
  organizerName: '',
  maxParticipants: '200',
  giftBudget: '',
  eventDate: '',
  description: '',
  instructions: '',
};

function validate(values) {
  const errors = {};
  const roomName = values.roomName.trim();
  const organizerName = values.organizerName.trim();
  const max = Number(values.maxParticipants);

  if (roomName.length < 2 || roomName.length > 80) errors.roomName = 'Room names need 2 to 80 characters.';
  if (!organizerName) errors.organizerName = 'Enter your name or codename.';
  else if (organizerName.length > PARTICIPANT_NAME_MAX_LENGTH) {
    errors.organizerName = `Keep it under ${PARTICIPANT_NAME_MAX_LENGTH} characters.`;
  }
  if (!Number.isInteger(max) || max < CAPACITY.MIN || max > CAPACITY.MAX) {
    errors.maxParticipants = `Choose between ${CAPACITY.MIN} and ${CAPACITY.MAX} participants.`;
  }
  if (values.giftBudget.length > 60) errors.giftBudget = 'Keep the budget under 60 characters.';
  if (values.description.length > 500) errors.description = 'Keep the description under 500 characters.';
  if (values.instructions.length > 1000) errors.instructions = 'Keep the instructions under 1000 characters.';

  return errors;
}

export function CreateRoomPage() {
  const navigate = useNavigate();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(field) {
    return (event) => setValues((current) => ({ ...current, [field]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError(null);

    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      const room = await createRoom({
        ...values,
        roomName: values.roomName.trim(),
        organizerName: values.organizerName.trim(),
        maxParticipants: Number(values.maxParticipants),
      });
      navigate(`/room/${room.out_room_id}`);
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'We could not create your room. Please try again.'));
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest/70 hover:text-forest">
        <ArrowLeft size={16} /> Back home
      </Link>

      <Card className="animate-fade-up mt-5">
        <CardHeader className="p-8 pb-4">
          <CardTitle className="text-3xl">Create your wishlist room</CardTitle>
          <CardDescription className="text-base">
            You'll be the organizer and the first guest. We'll generate a room code to share with everyone.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8 pt-4">
          <form onSubmit={handleSubmit} className="space-y-8" noValidate>
            <RoomFields
              values={values}
              errors={errors}
              onChange={handleChange}
              showOrganizerName
            />

            {submitError && <Alert tone="error">{submitError}</Alert>}

            <div className="flex flex-col-reverse gap-3 border-t border-forest/10 pt-6 sm:flex-row sm:justify-end">
              <Link to="/" className={buttonVariants({ variant: 'ghost', size: 'lg' })}>
                Cancel
              </Link>
              <Button type="submit" variant="christmas" size="lg" disabled={submitting}>
                <PartyPopper size={18} /> {submitting ? 'Creating your room…' : 'Create room'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
