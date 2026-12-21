// [Input] Missing, malformed or revoked public share result.
// [Output] One anonymous unavailable state without source or account disclosure.
// [Pos] Public share error boundary.
// [Sync] 2026-12-18: Match the reader canvas and the temporary error layout.
import ShareUnavailable from '../ShareUnavailable';

export default function ShareNotFound() {
  return <ShareUnavailable/>;
}
