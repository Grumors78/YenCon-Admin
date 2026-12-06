import { useState } from "react";
import { api } from "../api.js";
import { ListControls, Pager, usePagedList } from "../ListControls.jsx";

export default function AdminVendors() {
  const list = usePagedList("/admin/vendors");
  const { data, error, loading, reload } = list;
  const [err, setErr] = useState("");

  async function patch(v, changes) {
    setErr("");
    try { await api(`/admin/vendors/${v.id}`, { method: "PATCH", body: changes }); reload(); } catch (e) { setErr(e.message); }
  }

  const items = data?.items || [];
  return (
    <>
      <h1>Shops</h1>
      <ListControls list={list} placeholder="Search by shop, town or owner" filters={[["pending", "Awaiting verification"], ["verified", "Verified"], ["suspended", "Suspended"]]} />
      {(error || err) && <p className="form-error" role="alert">{error || err}</p>}
      {loading && !data ? <p className="state">Loading…</p> : items.length === 0 ? (
        list.searching
          ? <div className="empty"><h3>No shops match</h3><p>Try a different search or filter.</p></div>
          : <div className="empty"><h3>No shops yet</h3><p>Shops appear here once sellers set up their profile.</p></div>
      ) : (
        <ul className="rows" aria-busy={loading}>
          {items.map((v) => {
            const state = v.suspended ? ["Suspended", "out"] : v.verified ? ["Verified", ""] : ["Awaiting verification", "pending"];
            return (
              <li key={v.id} className="row">
                <div className="shop-logo" aria-hidden="true">{v.shop[0]}</div>
                <div className="row-info">
                  <strong>{v.shop}</strong>
                  <span className="meta">{v.town} · WhatsApp {v.whatsapp}</span>
                  {v.owner && <span className="meta">Owner: {v.owner.name} · {v.owner.email || v.owner.phone}</span>}
                  <span className={"status " + state[1]}>{state[0]}</span>
                </div>
                <div className="row-actions">
                  {!v.suspended && (
                    <button className="chip" onClick={() => patch(v, { verified: !v.verified })}>
                      {v.verified ? "Remove verification" : "Verify shop"}
                    </button>
                  )}
                  <button className="chip danger" onClick={() => patch(v, { suspended: !v.suspended })}>
                    {v.suspended ? "Restore" : "Suspend"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Pager list={list} />
    </>
  );
}
