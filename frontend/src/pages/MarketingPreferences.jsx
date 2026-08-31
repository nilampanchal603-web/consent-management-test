import { useEffect, useState } from "react";
import { getMarketingPreferences, updateMarketingPreferences } from "../lib/api";
import { requestConsent, withdrawConsent } from "../consent-sdk/consentSDK";

const CHANNELS = [
    { key: "email", purpose: "marketing_email", title: "Email Marketing", description: "Receive product updates, offers, and newsletters by email." },
    { key: "sms", purpose: "marketing_sms", title: "SMS Marketing", description: "Get promotional messages and alerts via text message." },
    { key: "whatsapp", purpose: "marketing_whatsapp", title: "WhatsApp Marketing", description: "Receive offers and updates through WhatsApp." },
    { key: "phone", purpose: "marketing_phone", title: "Marketing Calls", description: "Allow our team to call you about products and offers." },
];

const MarketingPreferences = () => {
    const [preferences, setPreferences] = useState({});
    const [loading, setLoading] = useState(true);
    const [busyKey, setBusyKey] = useState(null);
    const [banner, setBanner] = useState(null);

    const load = () => {
        setLoading(true);
        getMarketingPreferences()
            .then((res) => setPreferences(res.preferences || {}))
            .catch((error) => setBanner({ type: "error", text: error.message }))
            .finally(() => setLoading(false));
    };

    useEffect(load, []);

    const toggle = async (channel) => {
        setBanner(null);
        setBusyKey(channel.key);
        const nextValue = !preferences[channel.key]?.enabled;

        try {
            if (nextValue) {
                // Turning on requires an active consent grant for this channel first.
                await requestConsent({
                    purpose: channel.purpose,
                    dataCategory: ["Contact Data", "Marketing Data"],
                    source: "Marketing Preferences",
                });
            } else {
                await withdrawConsent({ purpose: channel.purpose });
            }

            const res = await updateMarketingPreferences({ [channel.key]: nextValue });

            if (res.blockedChannels?.length) {
                setBanner({
                    type: "error",
                    text: `${channel.title} could not be enabled — consent missing or withdrawn.`,
                });
            } else {
                setBanner({ type: "success", text: res.message });
            }
            load();
        } catch (error) {
            setBanner({ type: "error", text: error.message });
        } finally {
            setBusyKey(null);
        }
    };

    return (
        <div
            className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 sm:py-12"
            data-consent-form="true"
            data-consent-purpose="marketing_email,marketing_sms,marketing_whatsapp,marketing_phone"
            data-consent-app-id="consent-test-app"
            data-personal-data="email,phone"
            data-data-category="Contact Data,Marketing Data"
        >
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

                {banner && (
                    <div
                        className={`mb-4 rounded-md px-3 py-2 text-sm ${
                            banner.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
                        }`}
                    >
                        {banner.text}
                    </div>
                )}

                {/* Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    {loading ? (
                        <p className="text-sm text-slate-500">Loading…</p>
                    ) : (
                        <ul className="divide-y divide-slate-200">
                            {CHANNELS.map((channel) => {
                                const checked = Boolean(preferences[channel.key]?.enabled);
                                const consentStatus = preferences[channel.key]?.consentStatus;
                                return (
                                    <li
                                        key={channel.key}
                                        className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-slate-900">
                                                {channel.title}
                                            </p>
                                            <p className="mt-0.5 text-sm text-slate-500">
                                                {channel.description}
                                            </p>
                                            {consentStatus && consentStatus !== "granted" && (
                                                <p className="mt-0.5 text-xs text-slate-400">
                                                    Consent status: {consentStatus}
                                                </p>
                                            )}
                                        </div>

                                        <button
                                            type="button"
                                            role="switch"
                                            aria-checked={checked}
                                            aria-label={channel.title}
                                            disabled={busyKey === channel.key}
                                            onClick={() => toggle(channel)}
                                            className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-60 ${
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
                    )}
                </div>

            </div>
        </div>
    );
};

export default MarketingPreferences;
