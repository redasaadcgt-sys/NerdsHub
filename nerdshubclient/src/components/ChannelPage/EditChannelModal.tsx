import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { channelValidators, validateChannelFields } from "../../utils/validations/channelValidations";
import Avatar from "../Avatar";
import RemoveButton from "../RemoveButton"
import { getImageUrl } from "../../utils/imageUrl";
import { UploadIcon } from "../Icons";
import {initChannel, type Channel, type UpdateChannelDto, type CreateChannelDto} from "../../types/Channel";
import { updateChannel, createChannel } from "../../services/channelService";

interface EditChannelModalProps {
    channel: Channel | null;
    onUpdated: (updatedChannel: Channel) => void;
    onClose: () => void;
    mode?: "create" | "edit";
}

function EditChannelModal({
    channel,
    onUpdated,
    onClose,
    mode = "edit",
}: EditChannelModalProps) {
    const initialChannel = channel ?? initChannel();

    const [name, setName] = useState(initialChannel.channelName);
    const [description, setDescription] = useState(initialChannel.description ?? "");
    const [avatarUrl, setAvatarUrl] = useState(initialChannel.avatarUrl ?? "");
    const [bannerUrl, setBannerUrl] = useState(initialChannel.bannerUrl ?? "");
    const [isPublic, setIsPublic] = useState(initialChannel.isPublic);
    const [allowComments, setAllowComments] = useState(initialChannel.allowComments);


    const avatarInputRef = useRef<HTMLInputElement>(null);
    const bannerInputRef = useRef<HTMLInputElement>(null);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [bannerFile, setBannerFile] = useState<File | null>(null);
    const [removeAvatar, setRemoveAvatar] = useState(false);
    const [removeBanner, setRemoveBanner] = useState(false);

    const [bannerError, setBannerError] = useState(false);

    const [channelSaving, setChannelSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);


    const handleImageUpload = (
        file: File,
        setImage: (value: string) => void,
        setFile: (value: File | null) => void,
        setRemove: (value: boolean) => void,
        validator: (file: File) => string,
        setImageError?: (value: boolean) => void
    ) => {
        const validationError = validator(file);

        if (validationError) {
            setError(validationError);
            return;
        }

        setError(null);
        setFile(file);
        setRemove(false);

        const reader = new FileReader();

        reader.onload = () => {
            if (typeof reader.result === "string") {
                setImage(reader.result);
                setImageError?.(false);
            }
        };

        reader.readAsDataURL(file);
    };

    const handleAvatarChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];

        if (!file) return;

        handleImageUpload(
            file,
            setAvatarUrl,
            setAvatarFile,
            setRemoveAvatar,
            channelValidators.avatar
        );

        e.target.value = "";
    };

    const handleBannerChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];

        if (!file) return;

        handleImageUpload(
            file,
            setBannerUrl,
            setBannerFile,
            setRemoveBanner,
            channelValidators.banner,
            setBannerError
        );

        e.target.value = "";
    };

    const handleRemoveAvatar = () => {
        setAvatarUrl("");
        setAvatarFile(null);
        setRemoveAvatar(Boolean(initialChannel.avatarUrl));
    };

    const handleRemoveBanner = () => {
        setBannerUrl("");
        setBannerFile(null);
        setRemoveBanner(Boolean(initialChannel.bannerUrl));
        setBannerError(false);
    };

    const handleCreateChannel = async () => {
        setError(null);

        const newChannel: CreateChannelDto = {
            channelName: name.trim(),
            description: description.trim(),
            avatar: avatarFile,
            banner: bannerFile,
            isPublic,
            allowComments,
        };

        const values = {
            channelName: newChannel.channelName,
            description: newChannel.description ?? "",
        };

        const rules = {
            channelName: channelValidators.channelName,
            description: channelValidators.description,
        };

        const validationErrors = validateChannelFields(values, rules);

        if (Object.keys(validationErrors).length > 0) {
            setError(Object.values(validationErrors).join(" "));
            return;
        }

        try {
            const createdChannel = await createChannel(newChannel);

            onUpdated(createdChannel);
            onClose();
        } catch (err) {
            console.error("Error creating channel:", err);

            if (axios.isAxiosError(err)) {
                const responseData = err.response?.data;

                if (responseData?.errors) {
                    const messages = Object.values(responseData.errors)
                        .flat()
                        .join(" ");

                    setError(messages);
                } else {
                    setError(
                        responseData?.message ||
                        "Something went wrong. Please try again."
                    );
                }
            } else {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong. Please try again."
                );
            }
        }
    };

    const handleUpdateChannel = async () => {
        setError(null);

        const updatedChannel: UpdateChannelDto = {
            channelName: name.trim(),
            description: description.trim(),
            avatar: avatarFile,
            banner: bannerFile,
            removeAvatar,
            removeBanner,
            isPublic,
            allowComments,
        };

        const originalChannel = {
            channelName: initialChannel.channelName,
            description: initialChannel.description ?? "",
            isPublic: initialChannel.isPublic,
            allowComments: initialChannel.allowComments,
        };

        const values = {
            channelName: updatedChannel.channelName ?? "",
            description: updatedChannel.description ?? "",
        };

        const rules = {
            channelName: channelValidators.channelName,
            description: channelValidators.description,
        };

        const validationErrors = validateChannelFields(values, rules);

        if (Object.keys(validationErrors).length > 0) {
            setError(Object.values(validationErrors).join(" "));
            return;
        }

        const updatedFields: UpdateChannelDto = {};

        if (updatedChannel.channelName !== originalChannel.channelName) {
            updatedFields.channelName = updatedChannel.channelName;
        }

        if (updatedChannel.description !== originalChannel.description) {
            updatedFields.description = updatedChannel.description;
        }

        if (avatarFile) {
            updatedFields.avatar = avatarFile;
        }

        if (bannerFile) {
            updatedFields.banner = bannerFile;
        }

        if (removeAvatar) {
            updatedFields.removeAvatar = true;
        }

        if (removeBanner) {
            updatedFields.removeBanner = true;
        }

        if (updatedChannel.isPublic !== originalChannel.isPublic) {
            updatedFields.isPublic = updatedChannel.isPublic;
        }

        if (updatedChannel.allowComments !== originalChannel.allowComments) {
            updatedFields.allowComments = updatedChannel.allowComments;
        }

        if (Object.keys(updatedFields).length === 0) {
            setError("You haven't made any changes.");
            return;
        }

        try {
            const updatedChannelResponse = await updateChannel(
                initialChannel.id,
                updatedFields
            );

            onUpdated(updatedChannelResponse);
            onClose();
        } catch (err) {
            console.error("Error updating channel:", err);

            if (axios.isAxiosError(err)) {
                const responseData = err.response?.data;

                if (responseData?.errors) {
                    const messages = Object.values(responseData.errors)
                        .flat()
                        .join(" ");

                    setError(messages);
                } else {
                    setError(
                        responseData?.message ||
                        "Something went wrong. Please try again."
                    );
                }
            } else {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong. Please try again."
                );
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (channelSaving) return;

        setChannelSaving(true);

        try {
            if (mode === "edit") {
                await handleUpdateChannel();
            } else {
                await handleCreateChannel();
            }
        } finally {
            setChannelSaving(false);
        }
    };

    const settings = [
        {
            title: "Public Channel",
            description: "Allow everyone to discover your channel.",
            value: isPublic,
            change: setIsPublic,
        },
        {
            title: "Allow Comments",
            description: "Allow viewers to comment on your videos.",
            value: allowComments,
            change: setAllowComments,
        }
    ];

    const labelClass ="block text-left text-sm font-medium text-gray-700 mb-2";

    const inputClass ="w-full bg-white border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm text-gray-800 outline-none transition-all focus:border-purple-400 focus:ring-2 focus:ring-purple-100";

    const uploadButtonClass = "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-purple-200 bg-white text-purple-700 text-sm font-medium hover:bg-purple-50 hover:border-purple-300 transition-colors";

    useEffect(() => {
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = "";
        };
    }, []);

    useEffect(() => {
        if (error) {
            document.getElementById("account-error")?.scrollIntoView({
                behavior: "smooth",
                block: "center",
            });
        }
    }, [error]);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/40 backdrop-blur-sm p-4">

            <div className="w-full max-w-xl max-h-[90vh] bg-white rounded-2xl border border-gray-100 shadow-2xl overflow-hidden flex flex-col">

                {/* Header */}
                <div className="flex items-center justify-between px-7 py-5 border-b border-gray-100 shrink-0">
                    <div className="text-left">
                        <h2 className="text-lg font-semibold text-gray-900">
                            {mode === "create" ? "Create Channel" : "Edit Channel"}
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
                            {mode === "create"
                                ? "Set up your channel and customize your presence on NerdsHub."
                                : "Update your channel information and settings."}
                        </p>
                    </div>

                    <button
                        type="button"
                        disabled={channelSaving}
                        onClick={onClose}
                        aria-label="Close"
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors text-xl"
                    >
                        ×
                    </button>
                </div>

                {/* Form */}
                <form
                    id="edit-channel-form"
                    onSubmit={handleSubmit}
                    className="overflow-y-auto px-7 py-6 space-y-7 text-left"
                >
                    {error && (
                        <p
                            id="account-error"
                            role="alert"
                            className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700"
                        >
                            {error}
                        </p>
                    )}

                    {/* Channel Identity */}
                    <section>
                        <h3 className="text-sm font-semibold text-gray-900 mb-4">
                            Channel Identity
                        </h3>

                        <div className="flex items-center gap-5">
                            <div className="relative w-20 h-20 shrink-0">
                                <Avatar
                                    src={avatarUrl}
                                    name={name}
                                    size={80}
                                />

                                {avatarUrl && (
                                    <RemoveButton
                                        onClick={handleRemoveAvatar}
                                        label="Remove avatar"
                                    />
                                )}
                            </div>

                            <div className="flex-1 min-w-0">
                                <label className={labelClass}>
                                    Profile Picture
                                </label>

                                <input
                                    ref={avatarInputRef}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleAvatarChange}
                                />

                                <button
                                    type="button"
                                    onClick={() => avatarInputRef.current?.click()}
                                    className={uploadButtonClass}
                                >
                                    <UploadIcon/>
                                    Upload Image
                                </button>

                                <p className="text-xs text-gray-400 mt-2">
                                    PNG, JPG or WEBP.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* General Information */}
                    <section className="space-y-4">
                        <div>
                            <label className={labelClass}>
                                Channel Name
                            </label>

                            <input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                maxLength={100}
                                required
                                placeholder="Enter channel name"
                                spellCheck={false}
                                className={inputClass}
                            />

                            <p className="text-xs text-gray-400 text-right mt-1.5">
                                {name.length}/100
                            </p>
                        </div>

                        <div>
                            <label className={labelClass}>
                                Description
                            </label>

                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={4}
                                maxLength={1000}
                                placeholder="Describe your channel..."
                                spellCheck={false}
                                className={`${inputClass} resize-none`}
                            />

                            <p className="text-xs text-gray-400 text-right mt-1.5">
                                {description.length}/1000
                            </p>
                        </div>
                    </section>

                    {/* Banner */}
                    <section>
                        <h3 className="text-sm font-semibold text-gray-900 mb-4">
                            Channel Banner
                        </h3>

                        <div className="relative w-full h-32 rounded-lg border border-gray-200 bg-gray-50 overflow-hidden mb-4">
                            {bannerUrl && !bannerError ? (
                                <img
                                    src={getImageUrl(bannerUrl)}
                                    alt="Banner preview"
                                    onError={() => setBannerError(true)}
                                    onLoad={() => setBannerError(false)}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <span className="text-sm text-gray-400">
                                        No banner selected
                                    </span>
                                </div>
                            )}

                            {bannerUrl && (
                                <RemoveButton
                                    onClick={handleRemoveBanner}
                                    label="Remove banner"
                                />
                            )}

                        </div>

                        <input
                            ref={bannerInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleBannerChange}
                        />

                        <button
                            type="button"
                            onClick={() => bannerInputRef.current?.click()}
                            className={uploadButtonClass}
                        >
                            <UploadIcon />
                            Upload Banner
                        </button>

                        <p className="text-xs text-gray-400 mt-2">
                            Choose a wide image for your channel banner.
                        </p>
                    </section>

                    {/* Channel Preferences */}
                    <section>
                        <div className="border-b border-gray-100 pb-3 mb-2">
                            <h3 className="text-sm font-semibold text-gray-900">
                                Channel Preferences
                            </h3>
                            <p className="text-xs text-gray-500 mt-1">
                                Manage your channel settings.
                            </p>
                        </div>

                        <div className="divide-y divide-gray-100">
                            {settings.map((setting) => (
                                <div
                                    key={setting.title}
                                    className="flex items-center justify-between gap-4 py-4"
                                >
                                    <div className="text-left">
                                        <h4 className="text-sm font-medium text-gray-800">
                                            {setting.title}
                                        </h4>

                                        <p className="text-xs text-gray-500 mt-1">
                                            {setting.description}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={setting.value}
                                        aria-label={setting.title}
                                        onClick={() => setting.change(!setting.value)}
                                        className={`relative w-9 h-5 rounded-full shrink-0 transition-colors duration-200 ${setting.value ? "bg-purple-600" : "bg-gray-300"
                                            }`}
                                    >
                                        <span
                                            className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${setting.value ? "translate-x-4" : "translate-x-0"
                                                }`}
                                        />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </section>
                </form>

                {/* Footer */}
                <div className="px-7 py-4 border-t border-gray-100 bg-white flex items-center justify-end gap-3 shrink-0">

                    <button
                        type="button"
                        disabled={channelSaving}
                        onClick={onClose}
                        className="action-button px-4 py-2.5 rounded-lg border border-gray-200 text-gray-600 bg-white text-sm font-medium"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        form="edit-channel-form"
                        disabled={channelSaving}
                        className="action-button bg-purple-600 px-5 py-2.5 rounded-lg text-white text-sm font-medium shadow-sm"
                    >
                        {channelSaving
                            ? "Saving..."
                            : mode === "create"
                                ? "Create Channel"
                                : "Save Changes"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default EditChannelModal;
