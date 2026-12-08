import { useState } from "react";
import { api } from "../api.js";
import { ListControls, Pager, usePagedList } from "../ListControls.jsx";

const when = (d) => new Date(d).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

function Ticket({ t, onChanged }) {
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function send(e) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      await api(`/admin/tickets/${t.id}/reply`, { method: "POST", body: { text: reply } });
      setReply("");
      onChanged();
    } catch (e2) { setErr(e2.message); }
    setBusy(false);
  }
  async function setStatus(status) {
    setErr("");
    try { await api(`/admin/tickets/${t.id}`, { method: "PATCH", body: { status } }); onChanged(); } catch (e2) { setErr(e2.message); }
  }

  return (
    <li className="ticket">
      <details>
        <summary>
          <span className="ticket-top">
            <strong>{t.subject}</strong>
            <span className={"status" + (t.status === "open" ? " pending" : t.status === "closed" ? " out" : "")}>{t.status}</span>
          </span>
          <span className="meta">{t.name} · {t.category} · {when(t.createdAt)}</span>
        </summary>

        <p className="ticket-msg">{t.message}</p>
        <p className="meta">Replies are emailed to <strong>{t.email}</strong>{t.hasAccount ? "" : " (no account)"}.</p>

        {t.replies.map((r, i) => (
          <div key={i} className="ticket-reply">
            <span className="meta">{r.by} · {when(r.at)}</span>
            <p className="ticket-msg">{r.text}</p>
          </div>
        ))}

        {t.status !== "closed" && (
          <form onSubmit={send} className="ticket-form">
            <label>Your reply
              <textarea value={reply} onChange={(e) => setReply(e.target.value)} required maxLength={3000} rows={5} />
            </label>
            {err && <p className="form-error" role="alert">{err}</p>}
            <span className="row-actions">
              <button className="btn" type="submit" disabled={busy || !reply.trim()}>{busy ? "Sending…" : "Send reply by email"}</button>
              <button className="chip" type="button" onClick={() => setStatus("closed")}>Close ticket</button>
            </span>
          </form>
        )}
        {t.status === "closed" && (
          <span className="row-actions"><button className="chip" onClick={() => setStatus("open")}>Reopen</button></span>
        )}
        {t.status === "closed" && err && <p className="form-error" role="alert">{err}</p>}
      </details>
    </li>
  );
}

export default function AdminSupport() {
  const list = usePagedList("/admin/tickets");
  const { data, error, loading, reload } = list;
  const items = data?.items || [];
  return (
    <>
      <h1>Support</h1>
      <ListControls list={list} placeholder="Search by subject, name or email" filters={[["open", "Open"], ["answered", "Answered"], ["closed", "Closed"]]} />
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading && !data ? <p className="state">Loading…</p> : items.length === 0 ? (
        <div className="empty"><h3>{list.searching ? "No messages match" : "No support messages yet"}</h3>{list.searching && <p>Try a different search or filter.</p>}</div>
      ) : (
        <ul className="tickets" aria-busy={loading}>
          {items.map((t) => <Ticket key={t.id} t={t} onChanged={reload} />)}
        </ul>
      )}
      <Pager list={list} />
    </>
  );
}
