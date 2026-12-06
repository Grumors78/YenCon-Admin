import { useState } from "react";
import { api } from "../api.js";
import { ListControls, Pager, usePagedList } from "../ListControls.jsx";

export default function AdminUsers() {
  const list = usePagedList("/admin/users");
  const { data, error, loading, reload } = list;
  const [err, setErr] = useState("");
  const [temp, setTemp] = useState(null); // a temporary password, shown once

  async function patch(u, changes) {
    setErr("");
    try { await api(`/admin/users/${u.id}`, { method: "PATCH", body: changes }); reload(); } catch (e) { setErr(e.message); }
  }
  async function resetPassword(u) {
    if (!window.confirm(`Reset ${u.name}'s password? They will be logged out everywhere.`)) return;
    setErr(""); setTemp(null);
    try {
      const d = await api(`/admin/users/${u.id}/reset-password`, { method: "POST" });
      setTemp({ name: u.name, password: d.tempPassword });
      reload();
    } catch (e) { setErr(e.message); }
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
      <ListControls list={list} placeholder="Search by name, email or phone" filters={[["suspended", "Suspended"], ["locked", "Locked out"]]} />
      {(error || err) && <p className="form-error" role="alert">{error || err}</p>}
      {temp && (
        <div className="notice" role="status">
          <strong>Temporary password for {temp.name}</strong>
          <code>{temp.password}</code>
          <span className="meta">Send it to them privately. It is shown only once, and they should change it after logging in.</span>
          <button className="chip" onClick={() => setTemp(null)}>Done</button>
        </div>
      )}
      {loading && !data ? <p className="state">Loading…</p> : items.length === 0 ? (
        <div className="empty"><h3>{list.searching ? "No users match" : "No users yet"}</h3>{list.searching && <p>Try a different search or filter.</p>}</div>
      ) : (
        <ul className="rows" aria-busy={loading}>
          {items.map((u) => (
            <li key={u.id} className="row">
              <div className="shop-logo" aria-hidden="true">{u.name[0]}</div>
              <div className="row-info">
                <strong>{u.name}</strong>
                <span className="meta">{u.email || u.phone} · {u.role}</span>
                <span className={"status" + (u.suspended ? " out" : "")}>{u.suspended ? "Suspended" : "Active"}</span>
                {u.locked && <span className="status locked">Locked after too many wrong passwords</span>}
              </div>
              <div className="row-actions">
                {u.locked && <button className="chip" onClick={() => patch(u, { unlock: true })}>Unlock</button>}
                {u.role !== "admin" && (
                  <>
                    <button className="chip" onClick={() => resetPassword(u)}>Reset password</button>
                    <button className="chip danger" onClick={() => patch(u, { suspended: !u.suspended })}>{u.suspended ? "Restore" : "Suspend"}</button>
                    <button className="chip danger" onClick={() => remove(u)}>Delete account</button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pager list={list} />
    </>
  );
}
