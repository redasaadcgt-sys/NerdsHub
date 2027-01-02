import { useEffect, useState } from "react";
import axios from "axios";
import { assets } from "../config/config";
import { accountValidators, validateAccountFields } from "../utils/validations/accountValidation";
import { useAuth } from "../context/auth/useAuth";
import { useNavigate, useSearchParams } from "react-router-dom";
import { createUser, loginUser } from "../services/userService";

function AuthPage() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { refreshAuth } = useAuth();

    const [formData, setFormData] = useState({
        name: "",
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const isLogin = searchParams.get("mode") !== "signup";

    const [rememberMe, setRememberMe] = useState(true);

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const toggleMode = () => {
        // Clear form fields
        setFormData({
            name: "",
            username: "",
            email: "",
            password: "",
            confirmPassword: "",
        });

        setRememberMe(true);

        // Clear messages
        setError("");
        setSuccess("");

        // Reset password visibility
        setShowPassword(false);
        setShowConfirmPassword(false);

        setSearchParams({
            mode: isLogin ? "signup" : "login"
        });
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleLogin = async () => {
        setError("");
        setSuccess("");

        const trimmedEmail = formData.email.trim();

        const values = {
            email: trimmedEmail,
            password: formData.password,
        };

        const rules = {
            email: accountValidators.email,
            password: (value: string) =>
                value ? "" : "Password is required.",
        };

        const validationErrors = validateAccountFields(values, rules);

        if (Object.keys(validationErrors).length > 0) {
            setError(Object.values(validationErrors).join(" "));
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await loginUser({
                identifier: trimmedEmail,
                password: formData.password,
                rememberMe,
            });

            const authenticated = await refreshAuth();

            if (!authenticated) {
                setError("Login succeeded, but we couldn't load your account. Please try again.");
                return;
            }

            setSuccess(`Welcome back, ${response.user.name}!`);


            navigate("/");

        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                const responseData = error.response?.data;

                if (error.response?.status === 429) {
                    setError("Too many requests. Please wait a moment before trying again.");
                } else if (error.response?.status === 401) {
                    setError(
                        responseData?.message ||
                        "Invalid email or password."
                    );
                } else if (responseData?.errors) {
                    const messages = Object.values(responseData.errors)
                        .flat()
                        .join(" ");

                    setError(messages);
                } else if (typeof responseData === "string") {
                    setError(responseData);
                } else {
                    setError(
                        responseData?.message ||
                        "Something went wrong. Please try again."
                    );
                }
            } else {
                setError(
                    error instanceof Error
                        ? error.message
                        : "Something went wrong. Please try again."
                );
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSignup = async () => {
        setError("");
        setSuccess("");

        const trimmedName = formData.name.trim();
        const trimmedUsername = formData.username.trim();
        const trimmedEmail = formData.email.trim();

        const values = {
            name: trimmedName,
            username: trimmedUsername,
            email: trimmedEmail,
            password: formData.password,
            confirmPassword: formData.confirmPassword,
        };

        const rules = {
            name: accountValidators.name,
            username: accountValidators.username,
            email: accountValidators.email,
            password: accountValidators.password,
            confirmPassword: (value: string) =>
                accountValidators.confirmPassword(value, formData.password),
        };

        const validationErrors = validateAccountFields(values, rules);

        if (Object.keys(validationErrors).length > 0) {
            setError(Object.values(validationErrors).join(" "));
            return;
        }

        setIsSubmitting(true);

        try {
            const newUser = await createUser({
                name: trimmedName,
                username: trimmedUsername,
                email: trimmedEmail,
                password: formData.password,
            });

            setFormData({
                name: "",
                username: "",
                email: trimmedEmail,
                password: "",
                confirmPassword: "",
            });

            setRememberMe(true);
            setShowPassword(false);
            setShowConfirmPassword(false);

            setError("");
            setSuccess(`Account created successfully! Welcome, ${newUser.name}.`);

            setSearchParams({ mode: "login" });

        } catch (error: unknown) {

            if (axios.isAxiosError(error)) {
                const responseData = error.response?.data;

                if (error.response?.status === 429) {
                    setError("Too many requests. Please wait a moment before trying again.");
                } else if (responseData?.errors) {
                    const messages = Object.values(responseData.errors)
                        .flat()
                        .join(" ");

                    setError(messages);
                } else if (typeof responseData === "string") {
                    setError(responseData);
                } else {
                    setError(
                        responseData?.message ||
                        "Failed to create account. Please try again."
                    );
                }
            } else {
                setError(
                    error instanceof Error
                        ? error.message
                        : "Failed to create account. Please try again."
                );
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (isLogin) {
            await handleLogin();
        } else {
            await handleSignup();
        }
    };


    const inputClass ="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 outline-none focus:bg-white focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition";
    const labelClass = "block text-left text-sm font-semibold text-gray-800 mb-1";

    const fields = [
        {
            label: "Full Name",
            name: "name",
            type: "text",
            placeholder: "Enter your full name",
            minLength: 2,
            maxLength: 50,
            registerOnly: true,
        },
        {
            label: "Username",
            name: "username",
            type: "text",
            placeholder: "Choose a username",
            minLength: 3,
            maxLength: 20,
            registerOnly: true,
        },
        {
            label: "Email Address",
            name: "email",
            type: "email",
            placeholder: "you@example.com",
            maxLength: 254,
        },
        {
            label: "Password",
            name: "password",
            type: showPassword ? "text" : "password",
            placeholder: "Enter your password",
            minLength: 8,
            maxLength: 128,
            showToggle: true,
            isVisible: showPassword,
            toggleVisibility: () => setShowPassword(!showPassword),
            showHint: true,
        },
        {
            label: "Confirm Password",
            name: "confirmPassword",
            type: showConfirmPassword ? "text" : "password",
            placeholder: "Confirm your password",
            registerOnly: true,
            minLength: 8,
            maxLength: 128,
            showToggle: true,
            isVisible: showConfirmPassword,
            toggleVisibility: () =>
                setShowConfirmPassword(!showConfirmPassword),
        },
    ];

    useEffect(() => {
        window.scrollTo(0,0);
    }, []);

    return (
        <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-white via-purple-50 to-[#f3efff] flex items-center justify-center px-4 py-3">

            {/* Decorative Background */}
            <div className="absolute top-10 left-10 w-40 h-40 bg-purple-200/40 rounded-full blur-3xl" />
            <div className="absolute bottom-10 right-10 w-56 h-56 bg-violet-200/50 rounded-full blur-3xl" />
  

            {/* Main Card */}
            <div className="relative w-full max-w-5xl grid md:grid-cols-2 bg-white rounded-3xl shadow-[0_20px_70px_rgba(91,33,182,0.12)] border border-purple-100 overflow-hidden animate-card-enter">

                {/* Left Decorative Panel */}
                <div className="hidden md:flex relative flex-col justify-between p-7
                    bg-gradient-to-b from-[#b49ac8] via-[#9675ad] to-[#684779]
                    text-white overflow-hidden">

                    <div className="absolute -right-16 -top-16 w-64 h-64 border border-white/20 rounded-full" />
                    <div className="absolute -right-8 -top-8 w-48 h-48 border border-white/20 rounded-full" />
                    <div className="absolute -left-20 -bottom-20 w-72 h-72 bg-white/10 rounded-full" />

                    {/* Logo */}
                    <div className="relative z-10">
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 flex items-center justify-center overflow-hidden">
                                <img
                                    src={assets.logo}
                                    alt="NerdsHub Logo"
                                    className="w-full h-full object-contain p-1"
                                />
                            </div>

                            <span className="text-2xl font-extrabold tracking-tight">
                                NerdsHub
                            </span>
                        </div>
                    </div>

                    {/* Welcome Content */}
                    <div className="relative z-10 my-5">

                        <h2 className="text-4xl font-extrabold leading-tight mb-4">
                            Connect.
                            <br />
                            Learn.
                            <br />
                            Grow together.
                        </h2>

                        <p className="text-purple-50 leading-relaxed max-w-sm">
                            Discover new ideas, connect with curious minds,
                            and be part of a community built for people who
                            love learning.
                        </p>

                        <div className="flex gap-3 mt-6">
                            <div className="w-10 h-1.5 rounded-full bg-white" />
                            <div className="w-5 h-1.5 rounded-full bg-white/40" />
                            <div className="w-5 h-1.5 rounded-full bg-white/40" />
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="relative z-10 text-sm text-purple-100">
                        © {new Date().getFullYear()} NerdsHub Community
                    </div>
                </div>

                {/* Right Form Panel */}

                <div className="p-5 sm:p-6 md:p-7">

                    {/* Back to Home */}
                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        className="flex items-center gap-2 text-gray-600 hover:text-purple-700 transition mb-4 group"
                    >
                        <span className="text-xl group-hover:-translate-x-1 transition-transform">
                            ←
                        </span>

                        <span className="text-sm font-semibold">
                            Back to Home
                        </span>
                    </button>

                    {/* Mobile Logo */}
                    <div className="md:hidden flex items-center justify-start gap-3 mb-5">
                        <img
                            src="/Logo.png"
                            alt="NerdsHub Logo"
                            className="w-10 h-10 object-contain"
                        />

                        <h1 className="text-2xl font-extrabold text-gray-900">
                            Nerds<span className="text-purple-600">Hub</span>
                        </h1>
                    </div>

                    {/* Welcome Label */}
                    <div className="mb-4">

                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide uppercase text-purple-700 bg-purple-50 border border-purple-100 px-3 py-0.5 rounded-full mb-2">
                            <span className="w-2 h-2 bg-purple-500 rounded-full" />
                            {isLogin ? "Welcome Back" : "Join the Community"}
                        </span>

                        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                            {isLogin ? "Let's get you in." : "Create your account."}
                        </h1>

                        <p className="text-gray-600 mt-2 text-sm leading-relaxed">
                            {isLogin
                                ? "Enter your details below to continue your journey with NerdsHub."
                                : "A few details and you'll be ready to explore NerdsHub."}
                        </p>
                    </div>

                    {/* Form */}
                    <form className="space-y-3" onSubmit={handleSubmit}>

                        {fields
                            .filter((field) => !field.registerOnly || !isLogin)
                            .map((field) => (
                                <div key={field.name}>
                                    <label className={labelClass}>
                                        {field.label}
                                    </label>

                                    <div className="relative">
                                        <input
                                            type={field.type}
                                            name={field.name}
                                            placeholder={field.placeholder}
                                            value={formData[field.name as keyof typeof formData]}
                                            onChange={handleChange}
                                            minLength={field.minLength}
                                            maxLength={field.maxLength}
                                            required
                                            spellCheck={false}
                                            className={`${inputClass} ${field.showToggle ? "pr-16" : ""}`}
                                        />

                                        {field.showToggle && (
                                            <button
                                                type="button"
                                                onClick={field.toggleVisibility}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-purple-600 focus:text-purple-600 transition-colors disabled:opacity-50"
                                            >
                                                {field.isVisible ? "Hide" : "Show"}
                                            </button>
                                        )}
                                    </div>

                                    {field.showHint && (
                                        <p className="mt-1 text-sm text-gray-500">
                                            Password must be at least 8 characters.
                                        </p>
                                    )}
                                </div>
                            ))}

                        {/* Remember Me */}
                        {isLogin && (
                            <label className="flex items-center justify-start gap-2 text-sm text-gray-600 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    className="accent-purple-600 w-4 h-4 rounded"
                                />
                                Remember me
                            </label>
                        )}

                        {error && (
                            <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="p-3 text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl">
                                {success}
                            </div>
                        )}

                        {/* Submit Button */}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="action-button bg-gradient-to-r from-purple-600 to-violet-500 w-full py-3 rounded-xl text-white font-bold shadow-lg"
                        >
                            {isSubmitting
                                ? (isLogin ? "Logging In..." : "Creating Account...")
                                : (isLogin ? "Login →" : "Create My Account →")}
                        </button>

                    </form>

                    {/* Bottom Toggle */}
                    <div className="mt-5 pt-4 border-t border-gray-100 text-left">

                        <p className="text-sm text-gray-600 mb-2">
                            {isLogin
                                ? "New to NerdsHub?"
                                : "Already part of NerdsHub?"}
                        </p>

                        <button
                            type="button"
                            onClick={toggleMode}
                            disabled={isSubmitting}
                            className="w-full py-2.5 rounded-xl border-2 border-purple-200 text-purple-700 font-semibold hover:bg-purple-50 hover:border-purple-400 transition"
                        >
                            {isLogin ? "Create an Account" : "Log In Instead"}
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default AuthPage;
