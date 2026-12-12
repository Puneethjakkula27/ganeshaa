import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();

  const linkClass = ({ isActive }) =>
    "flex-1 text-center py-3 text-sm font-medium " +
    (isActive ? "text-orange-600" : "text-gray-500");

  return (
    <div className="min-h-screen bg-orange-50 pb-16">
      <header className="bg-white shadow px-4 py-3 flex items-center justify-between">
        <div>
          <p className="font-bold text-orange-600">Ganeshaa</p>
          <p className="text-xs text-gray-500">
            {user.name} · {user.role}
          </p>
        </div>
        <button
          onClick={logout}
          className="text-sm bg-gray-800 text-white rounded-lg px-3 py-1.5"
        >
          Log out
        </button>
      </header>

      <main className="p-4 max-w-md mx-auto">
        <Outlet />
      </main>

        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t flex">
        <NavLink to="/" end className={linkClass}>
          Home
        </NavLink>
        <NavLink to="/donations" end className={linkClass}>
          Donations
        </NavLink>
        <NavLink to="/donations/new" className={linkClass}>
          + Add
        </NavLink>
        {user.role === "superadmin" && (
          <NavLink to="/admins" className={linkClass}>
            Admins
          </NavLink>
        )}
      </nav>
    </div>
  );
}