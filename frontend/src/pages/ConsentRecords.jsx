const consentRecords = [
    {
        id: "cns_001",
        purpose: "Account Creation",
        status: "granted",
        consentDate: "12 Jan 2026, 10:24 AM",
        withdrawalDate: "—",
        noticeVersion: "v1.0",
        source: "Signup Form",
        application: "Web App",
    },
    {
        id: "cns_002",
        purpose: "Email Marketing",
        status: "granted",
        consentDate: "12 Jan 2026, 10:24 AM",
        withdrawalDate: "—",
        noticeVersion: "v1.0",
        source: "Marketing Preferences",
        application: "Web App",
    },
    {
        id: "cns_003",
        purpose: "SMS Marketing",
        status: "withdrawn",
        consentDate: "12 Jan 2026, 10:24 AM",
        withdrawalDate: "03 Mar 2026, 06:11 PM",
        noticeVersion: "v1.0",
        source: "Marketing Preferences",
        application: "Web App",
    },
    {
        id: "cns_004",
        purpose: "KYC Aadhaar Verification",
        status: "granted",
        consentDate: "18 Feb 2026, 02:47 PM",
        withdrawalDate: "—",
        noticeVersion: "v2.1",
        source: "KYC Flow",
        application: "Mobile App",
    },
];

const FIELDS = [
    ["Purpose", "purpose"],
    ["Consent Status", "status"],
    ["Consent Date", "consentDate"],
    ["Withdrawal Date", "withdrawalDate"],
    ["Notice Version", "noticeVersion"],
    ["Source", "source"],
    ["Application", "application"],
];

const StatusPill = ({ status }) => {
    const styles = {
        granted: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
        withdrawn: "bg-red-50 text-red-700 ring-red-600/20",
        pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
    };
    const labels = { granted: "Granted", withdrawn: "Withdrawn", pending: "Pending" };
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status] || styles.pending}`}
        >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {labels[status] || status}
        </span>
    );
};

const cellValue = (record, key) =>
    key === "status" ? <StatusPill status={record.status} /> : record[key];

const ConsentRecords = () => {
    return (
        <div className="min-h-screen w-full bg-slate-50 px-4 py-10 sm:px-6 sm:py-12">
            <div className="mx-auto w-full max-w-5xl">

                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                        Consent Records
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        A complete history of the consents you have given and withdrawn.
                    </p>
                </div>

                {/* Desktop / tablet table */}
                <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
                                    {FIELDS.map(([label]) => (
                                        <th key={label} className="px-4 py-3 font-medium">
                                            {label}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {consentRecords.map((record) => (
                                    <tr key={record.id} className="hover:bg-slate-50/60">
                                        {FIELDS.map(([, key]) => (
                                            <td
                                                key={key}
                                                className={`px-4 py-3 align-middle ${
                                                    key === "purpose"
                                                        ? "font-medium text-slate-900"
                                                        : "text-slate-600"
                                                }`}
                                            >
                                                {cellValue(record, key)}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Mobile cards */}
                <div className="space-y-4 md:hidden">
                    {consentRecords.map((record) => (
                        <div
                            key={record.id}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <h2 className="text-sm font-semibold text-slate-900">
                                    {record.purpose}
                                </h2>
                                <StatusPill status={record.status} />
                            </div>
                            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3">
                                {FIELDS.filter(([, key]) => key !== "purpose" && key !== "status").map(
                                    ([label, key]) => (
                                        <div key={key}>
                                            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                                {label}
                                            </dt>
                                            <dd className="mt-0.5 text-sm text-slate-700">
                                                {record[key]}
                                            </dd>
                                        </div>
                                    )
                                )}
                            </dl>
                        </div>
                    ))}
                </div>

            </div>
        </div>
    );
};

export default ConsentRecords;
