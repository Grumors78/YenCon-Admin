import { useFetch } from "../useFetch.js";

const LABELS = [
  ["users", "Total users"],
  ["vendors", "Shops"],
  ["pending", "Awaiting verification"],
  ["products", "Products"],
  ["hidden", "Hidden products"],
  ["suspended", "Suspended shops"],
];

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
    </>
  );
}
