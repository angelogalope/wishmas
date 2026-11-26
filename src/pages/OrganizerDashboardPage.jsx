import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Lock, RefreshCw, UserMinus } from 'lucide-react';
import { useRoom } from '../hooks/useRoom';
import { useSupabaseSession } from '../hooks/useSupabaseSession';
import { getErrorMessage } from '../lib/errors';
import { getRoomSummary } from '../lib/roomRules';
import { closeRoom } from '../services/roomService';
import { removeParticipant } from '../services/participantService';
import { getDrawProgress, startSecretSanta } from '../services/secretSantaService';
import { ROOM_STATUS } from '../types/room';
import { LoadingScreen } from '../components/layout/LoadingScreen';
import { Alert } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Dialog } from '../components/ui/dialog';
import { Progress } from '../components/ui/progress';
import { CopyButton } from '../components/room/CopyButton';
import { DrawPanel } from '../components/room/DrawPanel';
import { NotMemberCard } from '../components/room/NotMemberCard';
import { RoomSettingsForm } from '../components/room/RoomSettingsForm';
import { RoomStatusBadge } from '../components/room/RoomStatusBadge';
import { ParticipantAvatar } from '../components/participants/ParticipantAvatar';

function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-3xl border border-forest/10 bg-white p-5 shadow-[0_8px_30px_rgba(22,75,53,0.06)]">
      <p className="text-xs font-semibold uppercase tracking-wider text-forest/60">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold text-forest">{value}</p>
      {hint && <p className="mt-1 text-xs text-forest/60">{hint}</p>}
    </div>
  );
}

export function OrganizerDashboardPage() {
  const { roomId } = useParams();
  const { session } = useSupabaseSession();
  const { room, participants, wishlists, loading, notMember, error, reload } = useRoom(roomId);
  const [drawProgress, setDrawProgress] = useState(null);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [closeOpen, setCloseOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [actionError, setActionError] = useState(null);

  const isOrganizer = Boolean(room) && room.organizer_id === session.user.id;
  const drawCompleted = room?.status === ROOM_STATUS.DRAW_COMPLETED;

  const loadProgress = useCallback(async () => {
    if (!drawCompleted || !isOrganizer) return;
    try {
      setDrawProgress(await getDrawProgress(roomId));
    } catch {
      setDrawProgress(null);
    }
  }, [drawCompleted, isOrganizer, roomId]);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  if (loading) return <LoadingScreen message="Opening the organizer dashboard…" />;
  if (notMember) return <NotMemberCard />;
  if (error || !room) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Alert tone="error">{getErrorMessage(error, 'We could not load this room.')}</Alert>
      </div>
    );
  }
  if (!isOrganizer) return <Navigate to={`/room/${roomId}`} replace />;

  const summary = getRoomSummary(room, participants, wishlists);

  async function handleStartDraw() {
    await startSecretSanta(roomId);
    await reload();
    await loadProgress();
  }

  async function handleRemove() {
    setRemoving(true);
    setActionError(null);
    try {
      await removeParticipant(roomId, removeTarget.id);
      setRemoveTarget(null);
      reload();
    } catch (err) {
      setActionError(getErrorMessage(err, 'We could not remove that guest.'));
    } finally {
      setRemoving(false);
    }
  }

  async function handleClose() {
    setClosing(true);
    setActionError(null);
    try {
      await closeRoom(roomId);
      setCloseOpen(false);
      reload();
    } catch (err) {
      setActionError(getErrorMessage(err, 'We could not close the room.'));
    } finally {
      setClosing(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <Link to={`/room/${roomId}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest/70 hover:text-forest">
            <ArrowLeft size={16} /> Back to the room
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-christmas">Organizer dashboard</p>
          <h1 className="break-words font-display text-3xl font-bold text-forest sm:text-4xl">{room.room_name}</h1>
          <div className="flex flex-wrap items-center gap-3">
            <RoomStatusBadge status={room.status} />
            <span className="font-mono text-sm font-semibold tracking-[0.2em] text-forest/80">{room.room_code}</span>
            <CopyButton value={room.room_code} label="Copy code" copiedLabel="Code copied" />
            <CopyButton
              value={`${window.location.origin}/join?code=${room.room_code}`}
              label="Copy invite link"
              copiedLabel="Link copied"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Participants" value={`${summary.count} / ${summary.max}`} hint="Joined so far" />
        <StatCard label="Remaining slots" value={summary.remaining} hint={summary.remaining ? 'Waiting for guests' : 'Room is full'} />
        <StatCard
          label="Wishlists complete"
          value={`${summary.wishlistsComplete} / ${summary.count}`}
          hint="Guests with at least one wish"
        />
        <StatCard
          label="Draw eligibility"
          value={drawCompleted ? 'Done' : summary.canDraw ? 'Ready' : 'Not yet'}
          hint={drawCompleted ? 'Assignments are locked' : summary.canDraw ? 'You can start the draw' : 'Needs a full room and all wishes'}
        />
      </div>

      {actionError && <Alert tone="error">{actionError}</Alert>}

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Room settings</CardTitle>
              <CardDescription>
                Update room details at any time. Capacity can change until the draw, but never below the current guest count.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RoomSettingsForm room={room} participantCount={summary.count} onSaved={reload} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Guests</CardTitle>
              <CardDescription>
                Remove a guest before the draw if they can't make it. Their wishes and photos are deleted with them.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-forest/10">
                {participants.map((participant) => {
                  const isSelf = participant.user_id === room.organizer_id;
                  return (
                    <li key={participant.id} className="flex items-center gap-3 py-3">
                      <ParticipantAvatar name={participant.name} seed={participant.id} size="sm" />
                      <span className="min-w-0 flex-1 truncate font-semibold text-forest">
                        {participant.name}
                        {isSelf && <span className="ml-2 text-xs font-medium text-forest/55">(you, organizer)</span>}
                      </span>
                      {!isSelf && !drawCompleted && (
                        <Button variant="danger" size="sm" onClick={() => setRemoveTarget(participant)}>
                          <UserMinus size={14} /> Remove
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <DrawPanel summary={summary} onStart={handleStartDraw} />

          {drawCompleted && (
            <Card>
              <CardHeader>
                <CardTitle>Reveal progress</CardTitle>
                <CardDescription>
                  See how many guests have opened their Secret Santa reveal. The assignments themselves stay private.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {drawProgress ? (
                  <>
                    <div className="flex items-baseline justify-between">
                      <span className="font-display text-3xl font-bold text-forest">
                        {drawProgress.revealed} / {drawProgress.total}
                      </span>
                      <span className="text-sm text-forest/65">revealed</span>
                    </div>
                    <Progress value={drawProgress.revealed} max={drawProgress.total} />
                  </>
                ) : (
                  <p className="text-sm text-forest/65">Progress is unavailable right now.</p>
                )}
                <Button variant="outline" size="sm" onClick={loadProgress}>
                  <RefreshCw size={14} /> Refresh
                </Button>
              </CardContent>
            </Card>
          )}

          {room.status !== ROOM_STATUS.CLOSED && (
            <Card>
              <CardHeader>
                <CardTitle>Close room</CardTitle>
                <CardDescription>
                  Closing stops new guests from joining and locks wishlist edits. You can still view the room.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="danger" onClick={() => setCloseOpen(true)}>
                  <Lock size={14} /> Close room
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Dialog
        open={Boolean(removeTarget)}
        onClose={() => !removing && setRemoveTarget(null)}
        title={`Remove ${removeTarget?.name ?? 'guest'}?`}
        description="They'll lose their seat in the room, and their wishes and photos will be deleted."
        footer={
          <>
            <Button variant="outline" onClick={() => setRemoveTarget(null)} disabled={removing}>
              Keep them
            </Button>
            <Button variant="christmas" onClick={handleRemove} disabled={removing}>
              {removing ? 'Removing…' : 'Remove guest'}
            </Button>
          </>
        }
      />

      <Dialog
        open={closeOpen}
        onClose={() => !closing && setCloseOpen(false)}
        title="Close this room?"
        description="No one else will be able to join, and wishlists will be locked."
        footer={
          <>
            <Button variant="outline" onClick={() => setCloseOpen(false)} disabled={closing}>
              Cancel
            </Button>
            <Button variant="christmas" onClick={handleClose} disabled={closing}>
              {closing ? 'Closing…' : 'Close room'}
            </Button>
          </>
        }
      />
    </div>
  );
}
