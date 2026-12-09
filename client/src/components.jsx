import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

export function ErrorMessage({ error }) {
  if (!error) return null;
  return <div className="error" role="alert" data-testid="error-message">
    <strong>{error.status ? `${error.status} ` : ''}{error.code}</strong>: {error.message}
    {error.status === 401 && <p><a href="/login">Sign in again</a></p>}
  </div>;
}

export function useResource(path) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision(n => n + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, loading: true, error: null });
    api(path, { signal: controller.signal }).then(data => {
      if (!controller.signal.aborted) setState({ data, loading: false, error: null });
    }).catch(error => {
      if (!controller.signal.aborted) setState({ data: null, loading: false, error });
    });
    return () => controller.abort();
  }, [path, revision]);
  return { ...state, refresh };
}

export function ResourceState({ resource, emptyMessage }) {
  if (resource.loading) return <p className="state" role="status" data-testid="loading">Loading…</p>;
  if (resource.error) return <ErrorMessage error={resource.error} />;
  if (resource.data.length === 0) return <p className="state state-empty" data-testid="empty-state">{emptyMessage}</p>;
  return null;
}

// F-07b AC-59: keyboard-operable disclosure of one ticket's status events. Every opening asks the
// server again; the server decides whether the caller is the owner or an assigned Host.
export function EventHistory({ entryId }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState({ data: null, loading: false, error: null });
  useEffect(() => {
    if (!open) return undefined;
    const controller = new AbortController();
    setState({ data: null, loading: true, error: null });
    api(`/entries/${encodeURIComponent(entryId)}/events`, { signal: controller.signal }).then(data => {
      if (!controller.signal.aborted) setState({ data, loading: false, error: null });
    }).catch(error => {
      if (!controller.signal.aborted) setState({ data: null, loading: false, error });
    });
    return () => controller.abort();
  }, [open, entryId]);
  const panelId = `events-${entryId}`;
  return <div className="events">
    <button type="button" aria-expanded={open} aria-controls={panelId} data-testid="show-events"
      onClick={() => setOpen(value => !value)}>
      {open ? 'Hide ticket history' : 'Show ticket history'}
    </button>
    {open && <div id={panelId}>
      {state.loading && <p className="state" role="status" data-testid="events-loading">Loading ticket history…</p>}
      <ErrorMessage error={state.error} />
      {state.data?.length === 0 && <p className="state state-empty" data-testid="events-empty">No events recorded for this ticket.</p>}
      {state.data?.length > 0 && <ol data-testid="event-list">
        {state.data.map((event, index) => <li key={index} data-testid="event">
          <strong data-testid="event-type">{event.eventType}</strong>: {event.fromStatus ?? 'new'} → {event.toStatus}{' '}
          <time dateTime={event.occurredAt}>{new Date(event.occurredAt).toLocaleString()}</time>
        </li>)}
      </ol>}
    </div>}
  </div>;
}

export function Ticket({ ticket, children }) {
  return <article className="ticket" data-testid="ticket" data-ticket-id={ticket.id}>
    <h3>Ticket #{ticket.ticketNo}</h3>
    <p>Party size: <span data-testid="ticket-party-size">{ticket.partySize}</span></p>
    <p>Status: <strong className={`badge badge-${ticket.status}`} data-testid="ticket-status">{ticket.status}</strong></p>
    {children}
  </article>;
}
