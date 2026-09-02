import React from "react";
import { useForm } from "react-hook-form";
import { createContact } from "../lib/api";

const Contact = () => {
    const { register, handleSubmit, reset, formState: { errors }, } = useForm({ mode: "all" });

    const validations = {
        name: {
            required: {
                value: true,
                message: "Name is required",
            },
            minLength: {
                value: 3,
                message: "Name must be at least 3 characters",
            },
        },

        email: {
            required: {
                value: true,
                message: "Email is required",
            },
        },

        phone: {
            required: {
                value: true,
                message: "Phone number is required",
            },
            pattern: {
                value: /^[6-9][0-9]{9}$/,
                message: "Phone number must be 10 digits",
            },
        },

        company: {
            required: {
                value: true,
                message: "Company name is required",
            },
        },

        message: {
            required: {
                value: true,
                message: "Message is required",
            },
            minLength: {
                value: 10,
                message: "Message must be at least 10 characters",
            },
        },

        consent: {
            required: {
                value: true,
                message: "Consent is required",
            },
        },
    };

    const onSubmit = async (data) => {
        try {
            const payload = {
                name: data.name,
                email: data.email,
                phone: data.phone,
                company: data.company,
                message: data.message,
                consent: data.consent,
            };

            const response = await createContact(payload);

            console.log("Contact submitted successfully:", response);

            alert("Your message has been sent successfully!");

            // Clear the complete form after successful submission
            reset();
        } catch (error) {
            console.error("Contact submission failed:", error);

            alert(error.message || "Failed to send message");
        }
    };
    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-4">

            <div className="w-full max-w-4xl rounded-xl bg-white p-5 shadow-lg border border-[#D8E5DC]">

                {/* Heading */}
                <h1 className="mb-1 text-center text-2xl font-bold text-[#26332C]">
                    Contact Us
                </h1>

                <p className="mb-4 text-center text-sm text-[#68756E]">
                    Have a question? Send us a message and we will get back to you.
                </p>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-2"
                    data-consent-form="true"
                    data-consent-purpose="contact_enquiry"
                    data-consent-app-id="consent-test-app"
                    data-personal-data="name,email,phone,company,message"
                    data-data-category="Identity Data,Contact Data"
                >

                    {/* Name */}
                    <div>
                        <label
                            htmlFor="name"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            Name
                        </label>

                        <input
                            type="text"
                            id="name"
                            placeholder="Enter your name"
                            {...register("name", validations.name)}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]" />

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.name?.message}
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
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]" />

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.email?.message}
                        </p>
                    </div>

                    {/* Phone */}
                    <div>
                        <label
                            htmlFor="phone"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            Phone
                        </label>

                        <input
                            type="tel"
                            id="phone"
                            placeholder="Enter your phone number"
                            {...register("phone", validations.phone)}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]" />

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.phone?.message}
                        </p>
                    </div>

                    {/* Company */}
                    <div>
                        <label
                            htmlFor="company"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            Company
                        </label>

                        <input
                            type="text"
                            id="company"
                            placeholder="Enter your company name"
                            {...register("company", validations.company)}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]" />

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.company?.message}
                        </p>
                    </div>

                    {/* Message */}
                    <div>
                        <label
                            htmlFor="message"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            Message
                        </label>

                        <textarea
                            id="message"
                            rows="3"
                            placeholder="Write your message..."
                            {...register("message", validations.message)}
                            className="w-full resize-none rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]" />

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.message?.message}
                        </p>
                    </div>

                    {/* Consent */}
                    <div className="rounded-md border border-[#D8E5DC] bg-[#EEF5F0] p-2.5">

                        <div className="flex items-start gap-2">

                            <input
                                type="checkbox"
                                id="consent"
                                {...register("consent", validations.consent)}
                                className="mt-1 h-4 w-4 accent-[#3F8F5B]" />

                            <label
                                htmlFor="consent"
                                className="text-xs leading-5 text-[#526058]">
                                I agree to the processing of my information
                                for responding to my enquiry.
                            </label>

                        </div>

                        <p className="mt-1 text-xs text-red-500">
                            {errors.consent?.message}
                        </p>

                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        className="w-full rounded-md bg-[#3F8F5B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#347A4D] focus:outline-none focus:ring-2 focus:ring-[#3F8F5B]/40">
                        Send Message
                    </button>

                </form>
            </div>

        </div>
    );
};

export default Contact;