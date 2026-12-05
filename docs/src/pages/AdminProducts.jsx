import { useState } from "react";
import { api } from "../api.js";
import { naira, thumb } from "../lib.js";
import { useFetch } from "../useFetch.js";

export default function AdminProducts() {
  const { data, error, loading, reload } = useFetch("/admin/products");
  const [err, setErr] = useState("");

  async function run(fn) {
    setErr("");
    try { await fn(); reload(); } catch (e) { setErr(e.message); }
  }
  const items = data?.items || [];

  return (
    <>
      <h1>Product moderation</h1>
      {(error || err) && <p className="form-error" role="alert">{error || err}</p>}
      {loading && !data ? <p className="state">Loading…</p> : items.length === 0 ? (
        <div className="empty"><h3>No products yet</h3></div>
      ) : (
        <ul className="rows">
          {items.map((p) => (
            <li key={p.id} className="row">
              {p.images[0] ? <img className="thumb" src={thumb(p.images[0])} alt="" /> : <div className="thumb" style={{ background: "#c7cae0" }} aria-hidden="true" />}
              <div className="row-info">
                <strong>{p.title}</strong>
                <span className="meta">{p.vendor?.shop || "Unknown shop"} · {naira(p.price)}</span>
                <span className={"status" + (p.hidden ? " out" : "")}>{p.hidden ? "Hidden from customers" : "Visible"}</span>
                {p.promoted && <span className="status">Shown on the Ads page</span>}
              </div>
              <div className="row-actions">
                <button className="chip" onClick={() => run(() => api(`/admin/products/${p.id}`, { method: "PATCH", body: { hidden: !p.hidden } }))}>
                  {p.hidden ? "Show" : "Hide"}
                </button>
                <button className="chip" onClick={() => run(() => api(`/admin/products/${p.id}`, { method: "PATCH", body: { promoted: !p.promoted } }))}>
                  {p.promoted ? "Remove from ads" : "Promote as ad"}
                </button>
                <button className="chip danger" onClick={() => window.confirm(`Delete "${p.title}" permanently?`) && run(() => api(`/admin/products/${p.id}`, { method: "DELETE" }))}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
