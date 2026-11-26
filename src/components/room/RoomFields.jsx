import { CAPACITY } from '../../types/room';
import { PARTICIPANT_NAME_MAX_LENGTH } from '../../types/participant';
import { Field, Input, Textarea } from '../ui/input';

/** Shared form fields for creating and editing a room. */
export function RoomFields({
  values,
  errors = {},
  onChange,
  showOrganizerName = false,
  capacityDisabled = false,
  minCapacity = CAPACITY.MIN,
  disabled = false,
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Room name" htmlFor="roomName" error={errors.roomName} className="sm:col-span-2">
        <Input
          id="roomName"
          value={values.roomName}
          onChange={onChange('roomName')}
          placeholder="CPDD Christmas Party 2026"
          maxLength={80}
          disabled={disabled}
          required
        />
      </Field>

      {showOrganizerName && (
        <Field
          label="Your name or codename"
          htmlFor="organizerName"
          error={errors.organizerName}
          hint="This is how other guests will see you."
          className="sm:col-span-2"
        >
          <Input
            id="organizerName"
            value={values.organizerName}
            onChange={onChange('organizerName')}
            placeholder="Santa's Helper"
            maxLength={PARTICIPANT_NAME_MAX_LENGTH}
            required
          />
        </Field>
      )}

      <Field
        label="Maximum participants"
        htmlFor="maxParticipants"
        error={errors.maxParticipants}
        hint={capacityDisabled ? 'Capacity is locked for this room.' : `Between ${minCapacity} and ${CAPACITY.MAX}.`}
      >
        <Input
          id="maxParticipants"
          type="number"
          inputMode="numeric"
          min={minCapacity}
          max={CAPACITY.MAX}
          value={values.maxParticipants}
          onChange={onChange('maxParticipants')}
          disabled={capacityDisabled || disabled}
          required
        />
      </Field>

      <Field label="Gift budget" htmlFor="giftBudget" error={errors.giftBudget} hint="Optional. For example: ₱25 to ₱40">
        <Input
          id="giftBudget"
          value={values.giftBudget}
          onChange={onChange('giftBudget')}
          placeholder="₱30"
          maxLength={60}
          disabled={disabled}
        />
      </Field>

      <Field label="Event date" htmlFor="eventDate" error={errors.eventDate} hint="Optional.">
        <Input
          id="eventDate"
          type="date"
          value={values.eventDate}
          onChange={onChange('eventDate')}
          disabled={disabled}
        />
      </Field>

      <Field label="Room description" htmlFor="description" error={errors.description} className="sm:col-span-2">
        <Textarea
          id="description"
          rows={3}
          value={values.description}
          onChange={onChange('description')}
          placeholder="A cosy evening of mulled wine, games and gift swapping."
          maxLength={500}
          disabled={disabled}
        />
      </Field>

      <Field
        label="Gift exchange instructions"
        htmlFor="instructions"
        error={errors.instructions}
        hint="Optional. Wrapping, shipping, or anything else guests should know."
        className="sm:col-span-2"
      >
        <Textarea
          id="instructions"
          rows={3}
          value={values.instructions}
          onChange={onChange('instructions')}
          maxLength={1000}
          disabled={disabled}
        />
      </Field>
    </div>
  );
}
