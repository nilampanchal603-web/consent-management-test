import { useEffect, useState } from "react";
import { getProfile } from "../lib/api";

const FIELD_LABELS = [
    ["fullName", "Full Name"],
    ["email", "Email"],
    ["phone", "Phone"],
    ["dateOfBirth", "Date of Birth"],
    ["gender", "Gender"],
    ["address", "Address"],
    ["city", "City"],
    ["state", "State"],
    ["pincode", "Pincode"],
];

const Profile = () => {
    const [profile, setProfile] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        getProfile()
            .then((res) => setProfile(res.profile))
            .catch((err) => setError(err.message));
    }, []);

    const initials = (profile?.fullName || "?")
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    if (error) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 text-sm text-red-600">
                {error}
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 text-sm text-slate-500">
                Loading…
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 sm:py-12">
            <div className="mx-auto w-full max-w-3xl">

                {/* Header */}
                <div className="mb-6 flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:p-8">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-2xl font-semibold text-white">
                        {initials}
                    </div>

                    <div className="min-w-0 flex-1 text-center sm:text-left">
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                            {profile.fullName}
                        </h1>
                        <p className="mt-0.5 truncate text-sm text-slate-500">
                            {profile.email}
                        </p>
                    </div>
                </div>

                {/* Personal Information */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <h2 className="text-base font-semibold tracking-tight text-slate-900">
                        Personal Information
                    </h2>

                    <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                        {FIELD_LABELS.map(([key, label]) => (
                            <div key={key}>
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                    {label}
                                </dt>
                                <dd className="mt-1 text-sm font-medium text-slate-900 break-words">
                                    {profile[key] || "—"}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>

            </div>
        </div>
    );
};

export default Profile;
