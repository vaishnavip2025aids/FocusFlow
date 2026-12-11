
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { LogOut, Zap } from "lucide-react";

function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    return (
        <div className="min-h-screen bg-slate-100 p-8">
            <div className="mx-auto max-w-6xl">
                <header className="flex items-center justify-between rounded-2xl bg-white p-6 shadow-sm">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold text-indigo-600">
                            <Zap /> FocusFlow
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Intelligent Productivity Platform
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-red-600 hover:bg-red-100"
                    >
                        <LogOut size={18} /> Logout
                    </button>
                </header>

                <div className="mt-8 rounded-2xl bg-white p-8 shadow-sm">
                    <h2 className="text-2xl font-bold">
                        Welcome, {user?.name || "User"}!
                    </h2>
                    <p className="mt-2 text-slate-500">
                        Your FocusFlow account is working.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
