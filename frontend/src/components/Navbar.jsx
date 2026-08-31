import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LINKS = [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/profile", label: "Profile" },
    { to: "/employment", label: "Employment" },
    { to: "/kyc", label: "KYC" },
    { to: "/kyc/bank-details", label: "Bank" },
    { to: "/document-upload", label: "Documents" },
    { to: "/marketing-preferences", label: "Marketing" },
    { to: "/settings/consents", label: "Consents" },
    { to: "/settings/privacy", label: "Privacy" },
];

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
            <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                <Link to="/dashboard" className="text-sm font-semibold tracking-tight text-slate-900">
                    Consent Test App
                </Link>

                <nav className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500">
                    {LINKS.map((link) => (
                        <Link key={link.to} to={link.to} className="hover:text-emerald-700">
                            {link.label}
                        </Link>
                    ))}
                </nav>

                <div className="flex items-center gap-3">
                    <span className="hidden text-xs text-slate-500 sm:inline">
                        {user?.fullName || user?.email}
                    </span>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-red-400 hover:text-red-600"
                    >
                        Logout
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
