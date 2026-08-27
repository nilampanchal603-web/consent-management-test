import { useState } from "react";

const options = [
    {
        key: "email",
        title: "Email Marketing",
        description: "Receive product updates, offers, and newsletters by email.",
    },
    {
        key: "sms",
        title: "SMS Marketing",
        description: "Get promotional messages and alerts via text message.",
    },
    {
        key: "whatsapp",
        title: "WhatsApp Marketing",
        description: "Receive offers and updates through WhatsApp.",
    },
    {
        key: "calls",
        title: "Marketing Calls",
        description: "Allow our team to call you about products and offers.",
    },
];

const MarketingPreferences = () => {
    const [preferences, setPreferences] = useState({
        email: false,
        sms: false,
        whatsapp: false,
        calls: false,
    });

    const toggle = (key) => {
        setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const onSave = () => {
        console.log(preferences);

        // Backend API (not wired yet):
        // PUT /api/marketing-preferences
    };

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 sm:py-12">
            <div className="mx-auto w-full max-w-lg">

                {/* Header */}
                <div className="mb-6 text-center">
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                        Marketing Preferences
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Choose how you would like to hear from us. Each channel can be turned on or off independently.
                    </p>
                </div>

                {/* Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <ul className="divide-y divide-slate-200">
                        {options.map((option) => {
                            const checked = preferences[option.key];
                            return (
                                <li
                                    key={option.key}
                                    className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-slate-900">
                                            {option.title}
                                        </p>
                                        <p className="mt-0.5 text-sm text-slate-500">
                                            {option.description}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={checked}
                                        aria-label={option.title}
                                        onClick={() => toggle(option.key)}
                                        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
                                            checked ? "bg-emerald-600" : "bg-slate-300"
                                        }`}
                                    >
                                        <span
                                            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                                                checked ? "translate-x-5" : "translate-x-0.5"
                                            }`}
                                        />
                                    </button>
                                </li>
                            );
                        })}
                    </ul>

                    <button
                        type="button"
                        onClick={onSave}
                        className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                    >
                        Save Preferences
                    </button>
                </div>

            </div>
        </div>
    );
};

export default MarketingPreferences;
