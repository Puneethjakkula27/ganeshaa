import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h1 className="text-xl font-bold">Welcome, {user.name}</h1>
      <p className="text-gray-500">The dashboard numbers will come in Week 3.</p>
    </div>
  );
}