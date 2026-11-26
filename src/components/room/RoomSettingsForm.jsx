import { useState } from 'react';
import { Save } from 'lucide-react';
import { getErrorMessage } from '../../lib/errors';
import { updateRoom } from '../../services/roomService';
import { CAPACITY, ROOM_STATUS } from '../../types/room';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';
import { RoomFields } from './RoomFields';

function toFormValues(room) {
  return {
    roomName: room.room_name,
    maxParticipants: String(room.max_participants),
    giftBudget: room.gift_budget ?? '',
    eventDate: room.event_date ?? '',
    description: room.description ?? '',
    instructions: room.instructions ?? '',
  };
}

export function RoomSettingsForm({ room, participantCount, onSaved }) {
  const [values, setValues] = useState(() => toFormValues(room));
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const locked = room.status === ROOM_STATUS.CLOSED;
  const capacityLocked = locked || room.status === ROOM_STATUS.DRAW_COMPLETED;

  function handleChange(field) {
    return (event) => {
      setSaved(false);
      setValues((current) => ({ ...current, [field]: event.target.value }));
    };
  }

  function validate() {
    const next = {};
    const name = values.roomName.trim();
    const max = Number(values.maxParticipants);

    if (name.length < 2 || name.length > 80) {
      next.roomName = 'Room names need 2 to 80 characters.';
    }
    if (!Number.isInteger(max) || max < CAPACITY.MIN || max > CAPACITY.MAX) {
      next.maxParticipants = `Capacity must be between ${CAPACITY.MIN} and ${CAPACITY.MAX}.`;
    } else if (max < participantCount) {
      next.maxParticipants = `Capacity cannot be below the ${participantCount} people already in the room.`;
    }
    if (values.giftBudget.length > 60) next.giftBudget = 'Keep the budget under 60 characters.';
    if (values.description.length > 500) next.description = 'Keep the description under 500 characters.';
    if (values.instructions.length > 1000) next.instructions = 'Keep the instructions under 1000 characters.';

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    if (!validate()) return;

    setSaving(true);
    try {
      await updateRoom(room.id, {
        ...values,
        roomName: values.roomName.trim(),
        maxParticipants: Number(values.maxParticipants),
      });
      setSaved(true);
      onSaved?.();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <RoomFields
        values={values}
        errors={errors}
        onChange={handleChange}
        capacityDisabled={capacityLocked}
        minCapacity={Math.max(CAPACITY.MIN, participantCount)}
        disabled={locked}
      />

      {error && <Alert tone="error">{error}</Alert>}
      {saved && <Alert tone="success">Room details saved.</Alert>}

      <div className="flex justify-end">
        <Button type="submit" disabled={saving || locked}>
          <Save size={16} /> {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
