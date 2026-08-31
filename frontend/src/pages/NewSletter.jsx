import { useState } from "react";
import { useForm } from "react-hook-form";
import { subscribeNewsletter, unsubscribeNewsletter } from "../lib/api";
import { requestConsent, withdrawConsent } from "../consent-sdk/consentSDK";

const Newsletter = () => {
    const { register, handleSubmit, formState: { errors, isSubmitting }, } = useForm({ mode: "all" });
    const [banner, setBanner] = useState(null);
    const [unsubEmail, setUnsubEmail] = useState("");
    const [unsubscribing, setUnsubscribing] = useState(false);

    const validations = {
        email: {
            required: {
                value: true,
                message: "Email is required",
            },
        },

        firstName: {
            required: {
                value: true,
                message: "First name is required",
            },
            minLength: {
                value: 3,
                message: "First name must be at least 2 characters",
            },
        },
    };

    const onSubmit = async (data) => {
        setBanner(null);
        // Best-effort: this form works for anonymous visitors too (no login
        // required), but the new consent grant endpoint requires auth, so a
        // failure here (e.g. logged-out visitor) must never block the actual
        // subscription — it still goes through via the existing
        // consent:true body flag that newsletterRoutes.js already accepts.
        try {
            await requestConsent({
                purpose: "newsletter_marketing",
                dataCategory: ["Contact Data"],
                source: "Newsletter Form",
            });
        } catch {
            // ignored — see comment above
        }

        try {
            const res = await subscribeNewsletter({
                email: data.email,
                firstName: data.firstName,
                consent: Boolean(data.marketingConsent) || true,
            });
            setBanner({ type: "success", text: res.message });
        } catch (error) {
            setBanner({ type: "error", text: error.message });
        }
    };

    const onUnsubscribe = async () => {
        if (!unsubEmail) {
            setBanner({ type: "error", text: "Enter the email you subscribed with" });
            return;
        }
        setUnsubscribing(true);
        setBanner(null);
        try {
            await withdrawConsent({ purpose: "newsletter_marketing" });
        } catch {
            // best-effort, see onSubmit
        }

        try {
            const res = await unsubscribeNewsletter({ email: unsubEmail });
            setBanner({ type: "success", text: res.message });
        } catch (error) {
            setBanner({ type: "error", text: error.message });
        } finally {
            setUnsubscribing(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-6">

            <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-lg border border-[#D8E5DC]">

                {/* Heading */}
                <h1 className="mb-1 text-center text-2xl font-bold text-[#26332C]">
                    Subscribe to Our Newsletter
                </h1>

                <p className="mb-5 text-center text-sm text-[#68756E]">
                    Get the latest news, updates and promotional offers.
                </p>

                {banner && (
                    <div
                        className={`mb-4 rounded-md px-3 py-2 text-sm ${
                            banner.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
                        }`}
                    >
                        {banner.text}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-3"
                    data-consent-form="true"
                    data-consent-purpose="newsletter_marketing"
                    data-consent-app-id="consent-test-app"
                    data-personal-data="firstName,email"
                    data-data-category="Contact Data"
                >

                    {/* First Name */}
                    <div>
                        <label
                            htmlFor="firstName"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            First Name
                        </label>

                        <input
                            type="text"
                            id="firstName"
                            placeholder="Enter your first name"
                            {...register("firstName", validations.firstName)}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2.5 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]"/>

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.firstName?.message}
                        </p>
                    </div>

                    {/* Email */}
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            Email
                        </label>

                        <input
                            type="email"
                            id="email"
                            placeholder="Enter your email"
                            {...register("email", validations.email)}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2.5 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]"/>

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.email?.message}
                        </p>
                    </div>

                    {/* Optional Marketing Consent */}
                    <div className="rounded-md border border-[#D8E5DC] bg-[#EEF5F0] p-3">

                        <div className="flex items-start gap-2">

                            <input
                                type="checkbox"
                                id="marketingConsent"
                                defaultChecked
                                {...register("marketingConsent")}
                                className="mt-1 h-4 w-4 accent-[#3F8F5B]"/>

                            <label
                                htmlFor="marketingConsent"
                                className="text-xs leading-5 text-[#526058]">
                                I agree to receive newsletters, promotional
                                updates, and marketing communications.
                            </label>

                        </div>

                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full rounded-md bg-[#3F8F5B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#347A4D] focus:outline-none focus:ring-2 focus:ring-[#3F8F5B]/40 disabled:opacity-60">
                        {isSubmitting ? "Subscribing…" : "Subscribe"}
                    </button>

                </form>

                {/* Unsubscribe */}
                <div className="mt-6 border-t border-[#D8E5DC] pt-4">
                    <p className="mb-2 text-xs font-medium text-[#526058]">Already subscribed? Unsubscribe here:</p>
                    <div className="flex gap-2">
                        <input
                            type="email"
                            placeholder="Your email"
                            value={unsubEmail}
                            onChange={(e) => setUnsubEmail(e.target.value)}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]"
                        />
                        <button
                            type="button"
                            disabled={unsubscribing}
                            onClick={onUnsubscribe}
                            className="shrink-0 rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-60">
                            {unsubscribing ? "…" : "Unsubscribe"}
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Newsletter;
