const personalInfo = [
    { label: "Full Name", value: "Nilam Panchal" },
    { label: "Email", value: "nilam@gmail.com" },
    { label: "Phone", value: "+91 9876543210" },
    { label: "Date of Birth", value: "15 Jun 1998" },
    { label: "Gender", value: "Female" },
    { label: "Address", value: "42, Green Residency, MG Road" },
    { label: "City", value: "Ahmedabad" },
    { label: "State", value: "Gujarat" },
    { label: "Pincode", value: "380009" },
];

const Profile = () => {
    return (
        <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 sm:py-12">
            <div className="mx-auto w-full max-w-3xl">

                {/* Header */}
                <div className="mb-6 flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:p-8">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-2xl font-semibold text-white">
                        NP
                    </div>

                    <div className="min-w-0 flex-1 text-center sm:text-left">
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                            Nilam Panchal
                        </h1>
                        <p className="mt-0.5 truncate text-sm text-slate-500">
                            nilam@gmail.com
                        </p>
                    </div>
                </div>

                {/* Personal Information */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <h2 className="text-base font-semibold tracking-tight text-slate-900">
                        Personal Information
                    </h2>

                    <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                        {personalInfo.map((item) => (
                            <div key={item.label}>
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                    {item.label}
                                </dt>
                                <dd className="mt-1 text-sm font-medium text-slate-900 break-words">
                                    {item.value}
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
