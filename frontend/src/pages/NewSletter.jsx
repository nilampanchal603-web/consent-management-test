import React from "react";
import { useForm } from "react-hook-form";

const Newsletter = () => {
    const { register, handleSubmit, formState: { errors }, } = useForm({ mode: "all" });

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

    const onSubmit = (data) => {
        console.log(data);

        // Backend API:
        // POST /api/newsletter/subscribe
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

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" >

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
                        className="w-full rounded-md bg-[#3F8F5B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#347A4D] focus:outline-none focus:ring-2 focus:ring-[#3F8F5B]/40">
                        Subscribe
                    </button>

                </form>

            </div>
        </div>
    );
};

export default Newsletter;