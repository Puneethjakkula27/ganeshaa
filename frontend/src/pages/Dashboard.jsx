import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-orange-50 p-4">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow p-6">
        <h1 className="text-xl font-bold">Welcome, {user.name}</h1>
        <p className="text-gray-500 mb-4">Role: {user.role}</p>
        <button
          onClick={logout}
          className="bg-gray-800 text-white rounded-xl px-4 py-2"
        >
          Log out
        </button>
      </div>
    </div>
  );
}