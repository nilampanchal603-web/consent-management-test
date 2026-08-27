const consentSettings = [
    { title: "Account Creation", description: "Required to create and maintain your account", status: "granted" },
    { title: "Marketing Communications", description: "Promotional emails, offers, and newsletters", status: "granted" },
    { title: "Analytics & Usage Tracking", description: "Helps us understand how the product is used", status: "granted" },
    { title: "Personalization", description: "Tailors content and recommendations to you", status: "off" },
];

const dataCategories = [
    { title: "Identity Data", description: "Name, date of birth, gender" },
    { title: "Contact Data", description: "Email, phone number, address" },
    { title: "Usage Data", description: "Pages visited, features used, session activity" },
    { title: "Device Data", description: "Browser, operating system, IP address" },
    { title: "Marketing Data", description: "Preferences, campaign responses" },
];

const StatusPill = ({ status }) => {
    const styles = {
        granted: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
        off: "bg-slate-100 text-slate-600 ring-slate-500/20",
        withdrawn: "bg-red-50 text-red-700 ring-red-600/20",
    };
    const labels = { granted: "Granted", off: "Off", withdrawn: "Withdrawn" };
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status] || styles.off}`}
        >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {labels[status] || status}
        </span>
    );
};

const Section = ({ title, description, children }) => (
    <section className="border-t border-slate-200 py-6 first:border-t-0 first:pt-0">
        <h2 className="text-base font-semibold tracking-tight text-slate-900">{title}</h2>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
        <div className="mt-4">{children}</div>
    </section>
);

const PrivacySettings = () => {
    return (
        <div className="min-h-screen w-full bg-slate-50 px-4 py-10 sm:px-6 sm:py-12">
            <div className="mx-auto w-full max-w-2xl">

                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                        Privacy Settings
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Review your privacy notice, manage consent, and control your personal data.
                    </p>
                </div>

                {/* Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                    {/* Privacy Notice */}
                    <Section
                        title="Privacy Notice"
                        description="How we collect, use, and protect your personal data."
                    >
                        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0 text-sm text-slate-600">
                                <p className="font-medium text-slate-800">Current version: v1.0</p>
                                <p className="mt-0.5">Last updated 12 Jan 2026</p>
                            </div>
                            <button
                                type="button"
                                className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-500 hover:text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 sm:w-auto"
                            >
                                View Privacy Notice
                            </button>
                        </div>
                    </Section>

                    {/* Consent Settings */}
                    <Section
                        title="Consent Settings"
                        description="Your current consent status for each processing purpose."
                    >
                        <ul className="divide-y divide-slate-200">
                            {consentSettings.map((item) => (
                                <li
                                    key={item.title}
                                    className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                                >
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-slate-900">{item.title}</p>
                                        <p className="mt-0.5 text-sm text-slate-500">{item.description}</p>
                                    </div>
                                    <StatusPill status={item.status} />
                                </li>
                            ))}
                        </ul>
                        <button
                            type="button"
                            className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 sm:w-auto"
                        >
                            Manage Consent Settings
                        </button>
                    </Section>

                    {/* Data Collection Categories */}
                    <Section
                        title="Data Collection Categories"
                        description="Types of personal data we may collect and process."
                    >
                        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {dataCategories.map((item) => (
                                <li
                                    key={item.title}
                                    className="rounded-xl border border-slate-200 bg-white p-3.5"
                                >
                                    <p className="text-sm font-medium text-slate-900">{item.title}</p>
                                    <p className="mt-0.5 text-sm text-slate-500">{item.description}</p>
                                </li>
                            ))}
                        </ul>
                    </Section>

                    {/* Request Data */}
                    <Section
                        title="Request Data"
                        description="Download a copy of the personal data we hold about you."
                    >
                        <button
                            type="button"
                            className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-500 hover:text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 sm:w-auto"
                        >
                            Request My Data
                        </button>
                    </Section>

                    {/* Withdraw Consent */}
                    <section className="mt-6 rounded-xl border border-red-200 bg-red-50/50 p-5">
                        <h2 className="text-base font-semibold tracking-tight text-red-800">
                            Withdraw Consent
                        </h2>
                        <p className="mt-1 text-sm text-red-700/80">
                            Withdraw consent for optional processing purposes. Some features may
                            stop working. This action is recorded.
                        </p>
                        <button
                            type="button"
                            className="mt-4 inline-flex w-full items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 shadow-sm transition hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 sm:w-auto"
                        >
                            Withdraw Consent
                        </button>
                    </section>

                    {/* Delete Account */}
                    <section className="mt-4 rounded-xl border border-red-200 bg-red-50/50 p-5">
                        <h2 className="text-base font-semibold tracking-tight text-red-800">
                            Delete Account
                        </h2>
                        <p className="mt-1 text-sm text-red-700/80">
                            Permanently delete your account and associated personal data. This
                            action cannot be undone.
                        </p>
                        <button
                            type="button"
                            className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 sm:w-auto"
                        >
                            Delete My Account
                        </button>
                    </section>

                </div>
            </div>
        </div>
    );
};

export default PrivacySettings;
