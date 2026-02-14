"use client"
import { LoaderCircle } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { toast } from "react-toastify";

export function Page() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false)
    const [formData, setFormData] = useState({
        phone: "",
        username: "",
        email: "",
        password: "",
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        if (!formData.email || !formData.password) {
            toast("Email and Password are Required")
            return;
        }
        try {
            setIsLoading(true)
            const result = await signIn("credentials", {
                username: formData.username,
                email: formData.email,
                password: formData.password,
                phone: formData.phone,
                redirect: false,
            });
            if (result?.error) {
                toast("Incorrect password or Email")
                setIsLoading(false)
                setFormData({
                    username: "",
                    phone: "",
                    password: "",
                    email: ""
                })
                return;
            }
            setIsLoading(false)
            router.replace("/")
            setFormData({
                username: "",
                phone: "",
                password: "",
                email: ""
            })

        } catch (error) {
            toast("server error occure try again");
            setIsLoading(false)
            setFormData({
                username: "",
                phone: "",
                password: "",
                email: ""
            })
            return;
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-linear-to-r from-teal-400 via-blue-500 to-pink-500">
            <div className="w-[90%] sm:w-[80%] md:w-[70%] lg:w-100 p-6 sm:p-8 space-y-6 bg-white/90 rounded-xl shadow-2xl backdrop-blur-sm">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-transparent bg-clip-text bg-linear-to-r from-teal-500 via-blue-600 to-pink-500">
                    {isLoading?<LoaderCircle className="animate-spin text-black inline-flex justify-center items-center"/>:"Login/SignUp"}
                </h2>
                <form className="space-y-4" onSubmit={handleSubmit}>
                    {/* Phone (Optional) */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Phone No. (Optional for Login)
                        </label>
                        <input
                            type="text"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            className="w-full px-3 py-2 text-black mt-1 border rounded-md focus:outline-none focus:ring-2 focus:ring-pink-400"
                            placeholder="Enter phone number"
                        />
                    </div>

                    {/* Username (Optional) */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Username (Optional for Login)
                        </label>
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            className="w-full text-black px-3 py-2 mt-1 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
                            placeholder="Enter username"
                        />
                    </div>

                    {/* Email (Required) */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Email <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="email"
                            name="email"
                            required
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full text-black px-3 py-2 mt-1 border rounded-md focus:outline-none focus:ring-2 focus:ring-teal-400"
                            placeholder="Enter email"
                        />
                    </div>

                    {/* Password (Required) */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Password <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="password"
                            name="password"
                            required
                            value={formData.password}
                            onChange={handleChange}
                            className="w-full px-3 py-2 mt-1 text-black border rounded-md focus:outline-none focus:ring-2 focus:ring-pink-400"
                            placeholder="Enter password"
                        />
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="w-full py-2 mt-4 text-white font-semibold rounded-md bg-linear-to-r from-teal-400 via-blue-500 to-pink-500 hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-blue-300"
                    >
                        Login
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Page;