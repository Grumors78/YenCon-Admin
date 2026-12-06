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
      <PhotoCleanup />
    </>
  );
}
