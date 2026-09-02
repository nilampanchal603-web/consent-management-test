import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { listConsents } from "../lib/api";

const FEATURES = [
    { to: "/profile", title: "Profile", description: "View your personal information." },
    { to: "/contact", title: "Contact Us", description: "Send us your questions or enquiries." },
    { to: "/request-demo", title: "Request Demo", description: "Request a product demonstration from our team." },
    { to: "/employment", title: "Employment", description: "Add, view or edit employment details." },
    { to: "/kyc", title: "KYC Verification", description: "View and manage Aadhaar, PAN and bank verification." },
    { to: "/document-upload", title: "Documents", description: "Upload, list or delete identity documents." },
    { to: "/support-ticket", title: "Support Ticket", description: "Create and manage customer support requests." },
    { to: "/marketing-preferences", title: "Marketing Preferences", description: "Control email/SMS/WhatsApp/phone opt-ins." },
    { to: "/newsletter", title: "Newsletter", description: "Subscribe or unsubscribe from the newsletter." },
    { to: "/feedback", title: "Feedback", description: "Share your feedback and help us improve our service." },
    { to: "/settings/consents", title: "Consent Settings", description: "List, grant or withdraw your consents." },
    { to: "/settings/privacy", title: "Privacy Settings", description: "Review your privacy notice and data categories." },
];

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [grantedCount, setGrantedCount] = useState(null);

    useEffect(() => {
        let active = true;
        listConsents()
            .then((res) => {
                if (!active) return;
                const granted = (res.consents || []).filter((c) => c.status === "granted").length;
                setGrantedCount(granted);
            })
            .catch(() => {
                if (active) setGrantedCount(null);
            });
        return () => {
            active = false;
        };
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    const initials = (user?.fullName || user?.email || "?")
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    return (
        <div className="min-h-screen w-full bg-slate-50 px-4 py-10 sm:px-6 sm:py-12">
            <div className="mx-auto w-full max-w-5xl">

                {/* Current user header */}
                <div className="mb-6 flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:justify-between sm:p-8">
                    <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xl font-semibold text-white">
                            {initials}
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                                Welcome, {user?.fullName || "there"}
                            </h1>
                            <p className="mt-0.5 text-sm text-slate-500">{user?.email}</p>
                            <p className="mt-1 text-xs text-slate-400">
                                {grantedCount === null ? "—" : `${grantedCount} active consent${grantedCount === 1 ? "" : "s"}`}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-red-400 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                    >
                        Logout
                    </button>
                </div>

                {/* Feature grid */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {FEATURES.map((feature) => (
                        <Link
                            key={feature.to}
                            to={feature.to}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-400 hover:shadow-md"
                        >
                            <h2 className="text-sm font-semibold text-slate-900">{feature.title}</h2>
                            <p className="mt-1 text-sm text-slate-500">{feature.description}</p>
                        </Link>
                    ))}
                </div>

            </div>
        </div>
    );
};

export default Dashboard;
