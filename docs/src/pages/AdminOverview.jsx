import { useState } from "react";
import { api } from "../api.js";
import { useFetch } from "../useFetch.js";

const LABELS = [
  ["users", "Total users"],
  ["vendors", "Shops"],
  ["pending", "Awaiting verification"],
  ["products", "Products"],
  ["hidden", "Hidden products"],
  ["suspended", "Suspended shops"],
  ["tickets", "Open support messages"],
];

// Photos are removed from Cloudinary automatically when products or accounts are deleted.
// This catches the leftovers: photos uploaded for a form that was never saved.
function PhotoCleanup() {
  const [s, setS] = useState({ busy: false, found: null, msg: "" });

  async function check() {
    setS({ busy: true, found: null, msg: "" });
    try { setS({ busy: false, found: await api("/admin/photo-cleanup"), msg: "" }); } catch (e) { setS({ busy: false, found: null, msg: e.message }); }
  }
  async function clean() {
    if (!window.confirm(`Permanently delete ${s.found.unused} unused photo${s.found.unused === 1 ? "" : "s"}?`)) return;
    setS({ ...s, busy: true, msg: "" });
    try {
      const d = await api("/admin/photo-cleanup", { method: "POST" });
      setS({ busy: false, found: null, msg: `Deleted ${d.deleted} unused photo${d.deleted === 1 ? "" : "s"}.` });
    } catch (e) { setS({ busy: false, found: null, msg: e.message }); }
  }

  return (
    <section className="notice" aria-label="Photo cleanup">
      <strong>Photo cleanup</strong>
      <span className="meta">Finds photos that no product or shop uses (for example, uploaded then never saved). Photos from the last 24 hours are always kept.</span>
      {s.found && (s.found.unused === 0
        ? <span className="status">Nothing to clean. {s.found.total} photos stored, all in use.</span>
        : <span className="status pending">{s.found.unused} of {s.found.total} stored photos are unused.</span>)}
      {s.msg && <span className="meta" role="status">{s.msg}</span>}
      <span className="row-actions">
        <button className="chip" onClick={check} disabled={s.busy}>{s.busy ? "Working…" : "Check for unused photos"}</button>
        {s.found?.unused > 0 && <button className="chip danger" onClick={clean} disabled={s.busy}>Delete unused photos</button>}
      </span>
    </section>
  );
}

// A message from the Yen Con team that appears in every member's notifications.
const PAGES = [["", "No link"], ["/", "Home page"], ["/ads", "Ads page"], ["/categories", "Categories"], ["/sell", "Sell page"], ["/support", "Help & support"]];

function Announcement() {
  const [s, setS] = useState({ busy: false, msg: "", error: "" });

  async function send(e) {
    e.preventDefault();
    const form = e.target;
    const f = new FormData(form);
    if (!window.confirm("Send this message to every member? It can't be taken back.")) return;
    setS({ busy: true, msg: "", error: "" });
    try {
      const d = await api("/admin/announcements", { method: "POST", body: { title: f.get("title"), body: f.get("body"), link: f.get("link") } });
      form.reset();
      setS({ busy: false, msg: `Sent to ${d.sent} member${d.sent === 1 ? "" : "s"}.`, error: "" });
    } catch (err) { setS({ busy: false, msg: "", error: err.message }); }
  }

  return (
    <form className="notice announce" onSubmit={send} aria-label="Send an announcement">
      <strong>Announcement</strong>
      <span className="meta">Sends a notification to every member.</span>
      <label>Title<input name="title" required minLength={3} maxLength={100} /></label>
      <label>Message<textarea name="body" required maxLength={300} rows={3} /></label>
      <label>When tapped, open
        <select name="link" defaultValue="">{PAGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      </label>
      {s.error && <span className="form-error" role="alert">{s.error}</span>}
      {s.msg && <span className="status" role="status">{s.msg}</span>}
      <span className="row-actions"><button className="btn" type="submit" disabled={s.busy}>{s.busy ? "Sending…" : "Send to everyone"}</button></span>
    </form>
  );
}

export default function AdminOverview() {
  const { data, error, loading, reload } = useFetch("/admin/stats");
  return (
    <>
      <h1>Admin overview</h1>
      {error ? <p className="form-error" role="alert">{error} <button className="chip" onClick={reload}>Try again</button></p>
        : loading ? <p className="state">Loading…</p>
        : (
          <div className="stats admin-stats">
            {LABELS.map(([key, label]) => (
              <div className="stat" key={key}><strong>{data[key]}</strong><span>{label}</span></div>
            ))}
          </div>
        )}
      <Announcement />
      <PhotoCleanup />
    </>
  );
}
