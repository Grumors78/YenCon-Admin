import { useEffect, useState } from "react";
import { useFetch } from "./useFetch.js";

// Search box + filter + page number for an admin list. The server does the searching and slicing,
// so the lists stay fast however many users, shops and products there are.
export function usePagedList(base) {
  const [input, setInput] = useState(""); // what is typed in the box
  const [q, setQ] = useState("");         // what is actually searched (after a short pause in typing)
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => { setQ(input.trim()); setPage(1); }, 350);
    return () => clearTimeout(t);
  }, [input]);

  const params = new URLSearchParams({ page: String(page) });
  if (q) params.set("q", q);
  if (filter !== "all") params.set("filter", filter);
  const fetched = useFetch(`${base}?${params}`);

  // The last item on the last page was deleted: step back instead of showing an empty page.
  const pages = fetched.data?.pages;
  useEffect(() => { if (pages && page > pages) setPage(pages); }, [pages, page]);

  return {
    ...fetched,
    input, setInput, q, page,
    filter, setFilter: (f) => { setFilter(f); setPage(1); },
    setPage: (n) => { setPage(n); window.scrollTo({ top: 0 }); },
    searching: q !== "" || filter !== "all",
  };
}

export function ListControls({ list, filters, placeholder }) {
  return (
    <div className="controls">
      <input className="search" type="search" value={list.input} onChange={(e) => list.setInput(e.target.value)} placeholder={placeholder} aria-label={placeholder} maxLength={60} />
      <div className="filters" role="group" aria-label="Show">
        {[["all", "All"], ...filters].map(([key, label]) => (
          <button key={key} type="button" className={"chip" + (list.filter === key ? " on" : "")} aria-pressed={list.filter === key} onClick={() => list.setFilter(key)}>{label}</button>
        ))}
      </div>
    </div>
  );
}

export function Pager({ list }) {
  const { data, page, setPage, loading } = list;
  if (!data || data.total === 0) return null;
  if (data.pages <= 1) return <p className="meta pager-note">{data.total} in total</p>;
  return (
    <nav className="pager" aria-label="Pages">
      <button className="chip" disabled={page <= 1 || loading} onClick={() => setPage(page - 1)}>Previous</button>
      <span className="meta">Page {data.page} of {data.pages} · {data.total} in total</span>
      <button className="chip" disabled={page >= data.pages || loading} onClick={() => setPage(page + 1)}>Next</button>
    </nav>
  );
}
