import { useState } from "react";
import { api } from "../api.js";
import { useFetch } from "../useFetch.js";

export default function AdminUsers() {
  const { data, error, loading, reload } = useFetch("/admin/users");
  const [err, setErr] = useState("");

  async function toggle(u) {
    setErr("");
    try { await api(`/admin/users/${u.id}`, { method: "PATCH", body: { suspended: !u.suspended } }); reload(); } catch (e) { setErr(e.message); }
  }
  async function remove(u) {
    const extra = u.role === "vendor" ? ", their shop and all their products" : "";
    if (!window.confirm(`Permanently delete ${u.name}'s account${extra}? This cannot be undone.`)) return;
    setErr("");
    try { await api(`/admin/users/${u.id}`, { method: "DELETE" }); reload(); } catch (e) { setErr(e.message); }
  }
  const items = data?.items || [];

  return (
    <>
      <h1>Users</h1>
      {(error || err) && <p className="form-error" role="alert">{error || err}</p>}
      {loading && !data ? <p className="state">Loading…</p> : (
        <ul className="rows">
          {items.map((u) => (
            <li key={u.id} className="row">
              <div className="shop-logo" aria-hidden="true">{u.name[0]}</div>
              <div className="row-info">
                <strong>{u.name}</strong>
                <span className="meta">{u.email || u.phone} · {u.role}</span>
                <span className={"status" + (u.suspended ? " out" : "")}>{u.suspended ? "Suspended" : "Active"}</span>
              </div>
              <div className="row-actions">
                {u.role !== "admin" && (
                  <>
                    <button className="chip danger" onClick={() => toggle(u)}>{u.suspended ? "Restore" : "Suspend"}</button>
                    <button className="chip danger" onClick={() => remove(u)}>Delete account</button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
