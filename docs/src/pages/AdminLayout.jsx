import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const links = [["/", "Overview"], ["/vendors", "Vendors"], ["/products", "Products"], ["/users", "Users"], ["/support", "Support"]];

  return (
    <>
      <header className="admin-bar">
        <span className="logo">Yen<span>Con</span> Admin</span>
        <span className="who">{user.name}<button className="chip" onClick={logout}>Log out</button></span>
      </header>
      <div className="dash">
        <nav className="dash-nav" aria-label="Admin panel">
          {links.map(([to, label]) => <NavLink key={to} to={to} end>{label}</NavLink>)}
        </nav>
        <section className="dash-main">
          <Outlet />
        </section>
      </div>
    </>
  );
}
