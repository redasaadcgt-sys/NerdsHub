import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { WarningIcon } from "../components/Icons";
import { accountValidators, validateAccountFields } from "../utils/validations/accountValidation";
import { useAuth } from "../context/auth/useAuth";
import { useLocation } from "react-router-dom";
import { getImageUrl } from "../utils/imageUrl";
import Avatar from "../components/Avatar";
import SimpleHeader from "../components/SimpleHeader";
import Loading from "../components/Loading";

import type { UpdateUserDto } from "../types/User";
import { updateUser, deleteMyAccount } from "../services/userService";

import type { Channel } from "../types/Channel";
import { deleteChannel } from "../services/channelService";

import DeleteConfirmationModal from "../components/popups/DeleteConfirmationModal"
import LogoutConfirmationModal from "../components/popups/LogoutConfirmationModal";
import EditChannelModal from "../components/ChannelPage/EditChannelModal";


function SettingsPage() {
    const {
        user,
        updateCurrentUser,
        loading,
        logout,
        clearAuth,
        channel,
        setChannel,
        channelLoading,
    } = useAuth();

    const location = useLocation();
    const navigate = useNavigate();

    const [originalAccount, setOriginalAccount] = useState({
        name: user?.name ?? "",
        username: user?.username ?? "",
        email: user?.email ?? "",
    });

    const [account, setAccount] = useState({
        name: user?.name ?? "",
        username: user?.username ?? "",
        email: user?.email ?? "",
    });

    const [accountSaving, setAccountSaving] = useState(false);
    const [accountError, setAccountError] = useState("");
    const [accountSuccess, setAccountSuccess] = useState("");
    const [showDeleteAccountPopup, setShowDeleteAccountPopup] = useState(false);
    const [isDeletingAccount, setIsDeletingAccount] = useState(false);
    const [showLogoutPopup, setShowLogoutPopup] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const [channelMode, setChannelMode] = useState<"create" | "edit">("edit");
    const [showDeleteChannelPopup, setShowDeleteChannelPopup] = useState(false);
    const [isDeletingChannel, setIsDeletingChannel] = useState(false);
    const [showEditChannel, setShowEditChannel] = useState(false);

    const [bannerError, setBannerError] = useState(false);


    const handleAccountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setAccount({
            ...account,
            [e.target.name]: e.target.value,
        });
    };

    const handleUpdateAccount = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        if (!user) {
            setAccountError("You must be logged in to update your account.");
            return;
        }

        setAccountError("");
        setAccountSuccess("");

        const updatedAccount = {
            name: account.name.trim(),
            username: account.username.trim(),
            email: account.email.trim(),
        };

        const rules = {
            name: accountValidators.name,
            username: accountValidators.username,
            email: accountValidators.email,
        };

        const validationErrors = validateAccountFields(
            updatedAccount,
            rules
        );

        if (Object.keys(validationErrors).length > 0) {
            setAccountError(
                Object.values(validationErrors).join(" ")
            );
            return;
        }

        // Identify changed fields
        const updatedFields: UpdateUserDto = {};

        if (updatedAccount.name !== originalAccount.name) {
            updatedFields.name = updatedAccount.name;
        }

        if (updatedAccount.username !== originalAccount.username) {
            updatedFields.username = updatedAccount.username;
        }

        if (updatedAccount.email !== originalAccount.email) {
            updatedFields.email = updatedAccount.email;
        }

        // Check whether anything has changed
        if (Object.keys(updatedFields).length === 0) {
            setAccountError("You haven't made any changes.");
            return;
        }

        try {
            setAccountSaving(true);

            const updatedUser = await updateUser(user.id, updatedFields);

            const updatedAccount = {
                name: updatedUser.name,
                username: updatedUser.username,
                email: updatedUser.email,
            };

            // Update React state
            setAccount(updatedAccount);
            setOriginalAccount(updatedAccount);
            updateCurrentUser(updatedUser);

            setAccountSuccess("Account updated successfully!");

        } catch (error) {
            console.error("Error updating account:", error);

            setAccount(originalAccount);

            if (axios.isAxiosError(error)) {
                const responseData = error.response?.data;

                if (responseData?.errors) {
                    const messages = Object.values(responseData.errors)
                        .flat()
                        .join(" ");

                    setAccountError(messages);
                } else if (typeof responseData === "string") {
                    setAccountError(responseData);
                } else {
                    setAccountError(
                        responseData?.message ||
                        "Failed to update account. Please try again."
                    );
                }
            } else {
                setAccountError(
                    error instanceof Error
                        ? error.message
                        : "Failed to update account. Please try again."
                );
            }
        } finally {
            setAccountSaving(false);
        }
    };

    const handleAccountLogout = async () => {
        if (isLoggingOut) return;

        setIsLoggingOut(true);

        try {
            await logout();
        } catch (error) {
            console.error("Logout failed:", error);
        } finally {
            setIsLoggingOut(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (isDeletingAccount) return;

        setIsDeletingAccount(true);

        try {
            await deleteMyAccount();

            setShowDeleteAccountPopup(false);
            clearAuth();
        } catch (error) {
            console.error("Account deletion failed:", error);
        } finally {
            setIsDeletingAccount(false);
        }
    };

    const handleChannelClick = () => {
        if (channel?.id) {
            navigate(`/channel/${channel.id}`);
        }
    };

    const handleUpdateChannel = (updatedChannel: Channel) => {
        setChannel(updatedChannel);
    };

    const handleDeleteChannel = async () => {
        if (!channel || isDeletingChannel) return;

        setIsDeletingChannel(true);

        try {
            await deleteChannel(channel.id);

            setChannel(null);
            setBannerError(false);
            setShowDeleteChannelPopup(false);
        } catch (error) {
            console.error("Error deleting channel:", error);
            alert("Failed to delete channel. Please try again.");
        } finally {
            setIsDeletingChannel(false);
        }
    };

    const inputClass = "w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-500 outline-none transition-all duration-200 hover:border-gray-400 focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100";

    const labelClass = "block text-sm font-semibold text-gray-900";

    const accountFields = [
        {
            label: "Full Name",
            name: "name",
            placeholder: "Enter your full name",
            type: "text",
            minLength: 2,
            maxLength: 50,
            fullWidth: true,
        },
        {
            label: "Username",
            name: "username",
            placeholder: "Choose a username",
            type: "text",
            minLength: 3,
            maxLength: 20,
            fullWidth: false,
        },
        {
            label: "Email Address",
            name: "email",
            placeholder: "Enter your email address",
            type: "email",
            maxLength: 254,
            fullWidth: false,
        },
    ];

    useEffect(() => {
        if (location.hash === "#channel-management") {
            const element = document.getElementById("channel-management");

            element?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        } else {
            window.scrollTo(0, 0);
        }
    }, [location.hash]);


    if (loading) {
        return <Loading fullScreen message="Loading settings..." />;
    }

    if (!user) {
        return null;
    }

    return (
        <div className="min-h-screen w-full bg-[#f8f8fc] text-left">

            {/* Header */}
            <SimpleHeader />

            <div className="mx-auto w-full max-w-5xl space-y-7 p-4 sm:p-6 lg:p-8">

                {/* Account Management */}
                <section id="account-management" className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_4px_24px_rgba(30,20,60,0.035)]">

                    {/* Section Header */}
                    <div className="p-5 sm:p-7">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-gray-950">
                                    Account Management
                                </h2>

                                <p className="mt-1 text-sm text-gray-600">
                                    Manage your personal information and account access.
                                </p>
                            </div>

                            <span className="w-fit rounded-full border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-800">
                                Personal Account
                            </span>
                        </div>
                    </div>

                    <div className="h-px bg-gray-200" />

                    {/* Edit Account */}
                    <div className="p-5 sm:p-7">
                        <div className="mb-6">
                            <h3 className="text-base font-bold text-gray-950">
                                Personal Information
                            </h3>

                            <p className="mt-1 text-sm text-gray-600">
                                Update your personal details and login credentials.
                            </p>
                        </div>

                        <form onSubmit={handleUpdateAccount} className="space-y-5">

                            {/* Personal Information Fields */}
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                {accountFields.map((field) => (
                                    <div
                                        key={field.name}
                                        className={`space-y-2 ${field.fullWidth ? "sm:col-span-2" : ""
                                            }`}
                                    >
                                        <label
                                            htmlFor={field.name}
                                            className={labelClass}
                                        >
                                            {field.label}
                                        </label>

                                        <input
                                            id={field.name}
                                            type={field.type}
                                            name={field.name}
                                            value={account[field.name as keyof typeof account]}
                                            onChange={handleAccountChange}
                                            placeholder={field.placeholder}
                                            minLength={field.minLength}
                                            maxLength={field.maxLength}
                                            spellCheck={false}
                                            className={inputClass}
                                        />
                                    </div>
                                ))}
                            </div>


                            {/* Save Changes */}
                            <div className="flex flex-col gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:items-center">
                                <button
                                    type="submit"
                                    disabled={accountSaving}
                                    className="action-button w-full rounded-xl bg-purple-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-purple-800 sm:w-40"
                                >
                                    {accountSaving ? "Saving..." : "Save Changes"}
                                </button>

                                <span className="text-xs text-gray-600">
                                    Update your information whenever you need.
                                </span>
                            </div>

                            {accountSuccess && (
                                <p className="rounded-xl bg-green-50 p-3 text-sm font-medium text-green-700">
                                    {accountSuccess}
                                </p>
                            )}

                            {accountError && (
                                <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">
                                    {accountError}
                                </p>
                            )}
                        </form>
                    </div>

                    <div className="h-px bg-gray-200" />

                    {/* Security Notice */}
                    <div className="flex flex-col gap-1 px-5 py-5 sm:px-7">
                        <p className="text-sm font-bold text-gray-900">
                            Account Security
                        </p>

                        <p className="max-w-2xl text-xs leading-relaxed text-gray-700">
                            Keep your login credentials private. Use a strong password
                            and make sure your personal information stays up to date.
                        </p>
                    </div>

                    <div className="h-px bg-gray-200" />

                    {/* Inactive Account Warning */}
                    <div className="flex items-start gap-3 bg-amber-50/70 px-5 py-4 sm:px-7">
                        <div className="mt-0.5 shrink-0 text-amber-600">
                            <WarningIcon />
                        </div>

                        <p className="text-xs leading-relaxed text-amber-900">
                            <span className="font-semibold">Account inactivity:</span>{" "}
                            Accounts that remain inactive for two years may be permanently
                            deleted, along with their associated data. Log in periodically
                            to keep your account active.
                        </p>
                    </div>

                    <div className="h-px bg-gray-200" />

                    {/* Log Out */}
                    <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                        <div>
                            <h3 className="text-sm font-bold text-gray-950">
                                Log Out
                            </h3>

                            <p className="mt-1 text-sm text-gray-600">
                                Sign out of your NerdsHub account on this device.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowLogoutPopup(true)}
                            className="w-full rounded-xl border border-gray-300 bg-white px-6 py-2.5 text-sm font-semibold text-gray-800 transition hover:border-gray-400 hover:bg-gray-100 sm:w-36"
                        >
                            Log Out
                        </button>

                        {showLogoutPopup && (
                            <LogoutConfirmationModal
                                onCancel={() => setShowLogoutPopup(false)}
                                onLogout={handleAccountLogout}
                                isLoggingOut={isLoggingOut}
                            />
                        )}
                    </div>

                    <div className="h-px bg-gray-200" />

                    {/* Delete Account */}
                    <div className="bg-red-50/40 p-5 sm:p-7">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h3 className="text-sm font-bold text-red-800">
                                    Delete Account
                                </h3>

                                <p className="mt-1 max-w-lg text-sm leading-relaxed text-gray-700">
                                    Permanently delete your NerdsHub account and
                                    associated data. This action cannot be undone.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowDeleteAccountPopup(true)}
                                disabled={isDeletingAccount}
                                className="action-button bg-white border border-red-300 text-red-700 w-full rounded-xl px-5 py-2.5 text-sm font-semibold sm:w-36"
                            >
                                Delete Account
                            </button>

                            {showDeleteAccountPopup && (
                                <DeleteConfirmationModal
                                    title="Delete account?"
                                    description="Are you sure you want to delete this account? This action cannot be undone."
                                    onCancel={() => setShowDeleteAccountPopup(false)}
                                    onConfirm={handleDeleteAccount}
                                    isDeleting={isDeletingAccount}
                                />
                            )}
                        </div>
                    </div>

                </section>

                {/* Channel Management */}
                <section id="channel-management" className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_4px_24px_rgba(30,20,60,0.035)]">

                    <div className="p-5 sm:p-7">
                        <h2 className="text-lg font-bold text-gray-950">
                            Channel Management
                        </h2>

                        <p className="mt-1 text-sm text-gray-600">
                            Manage your NerdsHub channel and its settings.
                        </p>
                    </div>

                    <div className="h-px bg-gray-200" />

                    {channelLoading ? (
                        <div className="p-10 text-center">
                            <p className="text-sm text-gray-500">
                                Loading your channel...
                            </p>
                        </div>
                    ) : channel ? (
                        <>
                            {/* Existing Channel */}
                            <div className="p-5 sm:p-7">
                                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

                                    <Avatar
                                        src={channel.avatarUrl}
                                        name={channel.channelName}
                                        size={100}
                                        mobileSize={48}
                                        onClick={handleChannelClick}
                                    />

                                    <div className="min-w-0 flex-1">
                                        <h3 className="min-w-0 truncate text-base font-bold text-gray-950">
                                            {channel.channelName}
                                        </h3>

                                        <p className="mt-1 line-clamp-11 text-sm text-gray-600 break-words">
                                            {channel.description || "No description added."}
                                        </p>

                                        <div className="mt-3 flex flex-wrap gap-2">
                                            <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
                                                {channel.isPublic ? "Public" : "Private"}
                                            </span>

                                            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                                                {channel.allowComments
                                                    ? "Comments Enabled"
                                                    : "Comments Disabled"}
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setChannelMode("edit");
                                            setShowEditChannel(true);
                                        }}
                                        className="w-full rounded-xl bg-purple-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-purple-800 sm:w-40"
                                    >
                                        Edit Channel
                                    </button>
                                </div>

                                {/* Banner */}
                                <div className="mt-6">
                                    {channel.bannerUrl && !bannerError ? (
                                        <img
                                            src={getImageUrl(channel.bannerUrl)}
                                            alt="Channel banner"
                                            onError={() => setBannerError(true)}
                                            onLoad={() => setBannerError(false)}
                                            className="h-32 w-full rounded-xl border border-gray-200 object-cover"
                                        />
                                    ) : (
                                        <div className="h-32 w-full rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center">
                                            <span className="text-sm text-gray-400">
                                                No banner selected
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="h-px bg-gray-200" />

                            {/* Delete Channel */}
                            <div className="bg-red-50/40 p-5 sm:p-7">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <h3 className="text-sm font-bold text-red-800">
                                            Delete Channel
                                        </h3>
                                        <p className="mt-1 text-sm text-gray-600">
                                            Permanently delete your channel and its content.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        disabled={isDeletingChannel}
                                        onClick={() => setShowDeleteChannelPopup(true)}
                                        className="bg-white border border-red-300 text-red-700 w-full rounded-xl px-5 py-3 text-sm font-semibold sm:w-40"
                                    >
                                        Delete Channel
                                    </button>

                                    {showDeleteChannelPopup && (
                                        <DeleteConfirmationModal
                                            title="Delete channel?"
                                            description="Are you sure you want to delete this channel? This action cannot be undone."
                                            onCancel={() => setShowDeleteChannelPopup(false)}
                                            onConfirm={handleDeleteChannel}
                                            isDeleting={isDeletingChannel}
                                        />
                                    )}
                                </div>
                            </div>
                        </>
                    ) : (
                        /* No Channel */
                        <div className="flex w-full flex-col items-center p-8 text-center sm:p-12">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-50">
                                <span className="text-3xl text-purple-700">+</span>
                            </div>

                            <h3 className="mt-5 text-lg font-bold text-gray-950">
                                You don't have a channel yet
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">
                                Create your own channel to share videos, customize your
                                profile, and build your community on NerdsHub.
                            </p>

                            <button
                                type="button"
                                onClick={() => {
                                    setChannelMode("create");
                                    setShowEditChannel(true);
                                }}
                                className="mt-6 rounded-xl bg-purple-700 px-7 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-purple-800"
                            >
                                Create Your Channel
                            </button>
                        </div>
                    )}
                </section>

                {/* Footer */}
                <p className="pb-2 text-center text-xs text-gray-500">
                    NerdsHub · Settings
                </p>
            </div>
            {!channelLoading && showEditChannel && (
                <EditChannelModal
                    channel={channel}
                    onUpdated={handleUpdateChannel}
                    onClose={() => setShowEditChannel(false)}
                    mode={channelMode}
                />
            )}
        </div>
    );
}

export default SettingsPage;
