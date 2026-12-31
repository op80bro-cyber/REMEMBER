/*
# Enable realtime sync for memories

1. Changes
- Add `public.memories` to the `supabase_realtime` publication so the app can subscribe to insert/update/delete events.
- Realtime respects Row Level Security: authenticated users only receive events for rows they own (no SELECT policy for anon, and anon holds no grants), so private memories are never broadcast to other users or visitors.
- No schema or data changes.
*/

ALTER PUBLICATION supabase_realtime ADD TABLE memories;
