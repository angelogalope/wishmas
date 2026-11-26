import { ROOM_STATUS_META } from '../../types/room';
import { Badge } from '../ui/badge';

export function RoomStatusBadge({ status }) {
  const meta = ROOM_STATUS_META[status] ?? { label: status, tone: 'default' };
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}
