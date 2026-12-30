# Project notes

## Co-op: removed for now

The Supabase co-op was taken out before going public. When it comes back it'll be our own small server on a Linux VPS.

- Node with WebSockets, SQLite for saved cities, HTTPS in front (for example Caddy).
- The old co-op code is in the original repository's history, from before it was removed.
- Sync loans, repayments, tolls and offers between players.
- Only players with the room code should be able to read or change that city.

## Security rules for the custom co-op server

- The server checks every move and every saved city (start from src/lib/validate.ts, and bring back the move checks from history).
- Limit how often one person can try room codes (codes are 8 characters).
- Players can only reach a city with its room code, never list or delete them.
- No analytics or tracking.
