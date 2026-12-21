import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { UploadIcon } from "../Icons";
import { videoValidators, validateVideoFields } from "../../utils/validations/videoValidation";
import {createVideo, uploadVideoToMux, getVideoById} from "../../services/videoService";
import RemoveButton from "../RemoveButton"

interface UploadVideoModalProps {
    onClose: () => void;
    onUpload: () => void;
}

function UploadVideoModal({
    onClose,
    onUpload
}: UploadVideoModalProps) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [thumbnail, setThumbnail] = useState<File | null>(null);
    const [isPublic, setIsPublic] = useState(true);

    const videoInputRef = useRef<HTMLInputElement>(null);
    const thumbnailInputRef = useRef<HTMLInputElement>(null);
    const [videoPreview, setVideoPreview] = useState("");
    const [thumbnailPreview, setThumbnailPreview] = useState("");

    const [error, setError] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const progressRef = useRef<HTMLDivElement>(null);


    const waitForVideo = async (videoId: number) => {
        const maxAttempts = 100;

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            const video = await getVideoById(videoId);

            if (video) return video;

            await new Promise(resolve => setTimeout(resolve, 3000));
        }

        throw new Error(
            "Video processing is taking too long. Please try again later."
        );
    };

    const handleVideoChange = (file?: File) => {
        if (!file) return;

        if (!file.type.startsWith("video/")) {
            setError("Please select a valid video file.");
            return;
        }

        if (file.size > 500 * 1024 * 1024) {
            setError("Video size must be less than 500MB.");
            return;
        }

        setError("");
        setVideoFile(file);

        setVideoPreview((previous) => {
            if (previous) URL.revokeObjectURL(previous);
            return URL.createObjectURL(file);
        });
    };

    const handleRemoveVideo = () => {
        setVideoFile(null);
        setVideoPreview("");
    };

    const handleThumbnailChange = (file?: File) => {
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("Please select a valid image.");
            return;
        }

        setError("");
        setThumbnail(file);

        setThumbnailPreview((previous) => {
            if (previous) URL.revokeObjectURL(previous);
            return URL.createObjectURL(file);
        });
    };

    const handleRemoveThumbnail = () => {
        setThumbnail(null);
        setThumbnailPreview("");
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (isUploading) return;

        setError(null);

        const values = {
            title: title.trim(),
            description: description.trim(),
            videoFile,
            thumbnail,
        };

        const rules = {
            title: videoValidators.title,
            description: videoValidators.description,
            videoFile: videoValidators.videoFile,
            thumbnail: videoValidators.thumbnail,
        };

        const validationErrors = validateVideoFields(values, rules);

        if (Object.keys(validationErrors).length > 0) {
            setError(Object.values(validationErrors).join(" "));
            return;
        }

        if (!videoFile) {
            setError("Please select a video file.");
            return;
        }

        try {
            setIsUploading(true);
            setUploadProgress(0);

            setTimeout(() => {
                progressRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
            }, 100);

            // Create the video record and get the Mux upload URL
            const createdVideo = await createVideo({
                title: title.trim(),
                description: description.trim(),
                thumbnail,
                isPublic
            });

            // Upload the actual video file directly to Mux
            await uploadVideoToMux(
                createdVideo.uploadUrl,
                videoFile,
                (progress) => {
                    setUploadProgress(progress);
                }
            );
            
            // Wait until the video becomes available
            await waitForVideo(createdVideo.video.id);

            // Update page and close modal
            onUpload();
            onClose();

        } catch (err) {
            console.error("Error uploading video:", err);

            if (axios.isAxiosError(err)) {
                const responseData = err.response?.data;

                if (responseData?.errors) {
                    const messages = Object.values(responseData.errors)
                        .flat()
                        .join(" ");

                    setError(messages);
                } else {
                    setError(
                        typeof responseData === "string"
                            ? responseData
                            : responseData?.message ||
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
        } finally {
            setIsUploading(false);
        }
    };


    const settings = [
        {
            title: "Public Video",
            description: "Allow everyone to watch this video.",
            value: isPublic,
            change: setIsPublic,
        },
    ];

    const inputClass ="w-full bg-white border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 outline-none transition-all focus:border-purple-400 focus:ring-2 focus:ring-purple-100";

    const labelClass = "block text-left text-sm font-medium text-gray-700 mb-2";

    useEffect(() => {
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = "";
        };
    }, []);

    useEffect(() => {
        if (error) {
            document.getElementById("video-error")?.scrollIntoView({
                behavior: "smooth",
                block: "center",
            });
        }
    }, [error]);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/40 backdrop-blur-sm p-4">

            <div className="w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl border border-gray-100 shadow-2xl overflow-hidden flex flex-col">

                {/* Header */}
                <div className="flex items-center justify-between px-7 py-5 border-b border-gray-100 shrink-0">
                    <div className="text-left">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Upload Video
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Add a new video to your channel.
                        </p>
                    </div>

                    <button
                        type="button"
                        disabled={isUploading}
                        onClick={onClose}
                        aria-label="Close"
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors text-xl"
                    >
                        ×
                    </button>
                </div>

                {/* Form */}
                <form
                    id="upload-video-form"
                    onSubmit={handleSubmit}
                    className="overflow-y-auto px-7 py-6 space-y-6 text-left"
                >
                    {/* Error */}
                    {error && (
                        <p
                            id="video-error"
                            role="alert"
                            className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700"
                        >
                            {error}
                        </p>
                    )}

                    {/* Video Upload */}
                    <section>
                        <h3 className="text-sm font-semibold text-gray-900 mb-3">
                            Video File
                        </h3>

                        <input
                            ref={videoInputRef}
                            type="file"
                            accept="video/*"
                            className="hidden"
                            onChange={(e) => {
                                handleVideoChange(e.target.files?.[0]);
                                e.target.value = "";
                            }}
                        />

                        {videoPreview ? (
                            <div className="relative border border-gray-200 rounded-xl overflow-hidden">
                                <video
                                    src={videoPreview}
                                    controls
                                    className="w-full max-h-64 bg-black"
                                />
                                <RemoveButton
                                    label="Remove video"
                                    onClick={handleRemoveVideo}
                                />

                                <div className="flex items-center justify-between gap-3 p-3">
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-gray-800 truncate">
                                            {videoFile?.name}
                                        </p>

                                        <p className="text-xs text-gray-400 mt-1">
                                            {videoFile
                                                ? (videoFile.size / (1024 * 1024)).toFixed(2) + " MB"
                                                : ""}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => videoInputRef.current?.click()}
                                        className="text-sm font-medium text-purple-600 hover:text-purple-700 shrink-0"
                                    >
                                        Change
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => videoInputRef.current?.click()}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    handleVideoChange(e.dataTransfer.files?.[0]);
                                }}
                                className="w-full min-h-44 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center gap-3 hover:border-purple-300 hover:bg-purple-50/30 transition-colors"
                            >
                                <div className="w-11 h-11 rounded-full bg-purple-50 flex items-center justify-center text-purple-600">
                                        <UploadIcon />
                                </div>

                                <div>
                                    <p className="text-sm font-medium text-gray-700">
                                        Click to upload a video
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">
                                        MP4, MOV, WEBM · Maximum 500MB
                                    </p>
                                </div>
                            </button>
                        )}
                        {isUploading && (
                            <div className="space-y-2" ref={progressRef}>
                                <div className="flex justify-between text-sm">
                                    <span className="font-medium text-gray-700">
                                        Uploading video to Mux...
                                    </span>

                                    <span className="text-purple-600 font-semibold">
                                        {uploadProgress}%
                                    </span>
                                </div>

                                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-purple-600 rounded-full transition-all duration-200"
                                        style={{ width: `${uploadProgress}%` }}
                                    />
                                </div>
                            </div>
                        )}
                    </section>

                    {/* Video Details */}
                    <section className="space-y-4">
                        <div>
                            <label className={labelClass}>
                                Video Title
                            </label>

                            <input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                minLength={3}
                                maxLength={200}
                                required
                                placeholder="Enter video title"
                                spellCheck={false}
                                className={inputClass}
                            />

                            <p className="text-xs text-gray-400 text-right mt-1.5">
                                {title.length}/200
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
                                placeholder="Write a description for your video..."
                                spellCheck={false}
                                className={`${inputClass} resize-none`}
                            />
                            
                            <p className="text-xs text-gray-400 text-right mt-1.5">
                                {description.length}/1000
                            </p>
                        </div>
                    </section>

                    {/* Thumbnail */}
                    <section>
                        <h3 className="text-sm font-semibold text-gray-900 mb-3">
                            Video Thumbnail
                        </h3>

                        <input
                            ref={thumbnailInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                                handleThumbnailChange(e.target.files?.[0]);
                                e.target.value = "";
                            }}
                        />

                        <div className="flex items-center gap-4">
                            <div className="relative w-32 h-20 shrink-0">
                                <div className="w-full h-full rounded-lg border border-gray-200 bg-gray-50 overflow-hidden flex items-center justify-center">
                                    {thumbnailPreview ? (
                                        <img
                                            src={thumbnailPreview}
                                            alt="Thumbnail preview"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <span className="text-xs text-gray-400">
                                            No thumbnail
                                        </span>
                                    )}
                                </div>

                                {thumbnailPreview && (
                                    <RemoveButton
                                        label="Remove thumbnail"
                                        onClick={handleRemoveThumbnail}
                                    />
                                )}
                            </div>

                            <div>
                                <button
                                    type="button"
                                    onClick={() => thumbnailInputRef.current?.click()}
                                    className="px-4 py-2 rounded-lg border border-purple-200 bg-white text-purple-700 text-sm font-medium hover:bg-purple-50 transition-colors"
                                >
                                    {thumbnail ? "Change Thumbnail" : "Upload Thumbnail"}
                                </button>

                                <p className="text-xs text-gray-400 mt-2">
                                    JPG, PNG or WEBP.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Visibility */}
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
                </form>

                {/* Footer */}
                <div className="px-7 py-4 border-t border-gray-100 bg-white flex items-center justify-end gap-3 shrink-0">
                    <button
                        type="button"
                        disabled={isUploading}
                        onClick={onClose}
                        className="px-4 py-2.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium transition-colors"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        form="upload-video-form"
                        disabled={isUploading}
                        className="action-button bg-purple-600 px-5 py-2.5 rounded-lg text-white text-sm font-medium shadow-sm disabled:bg-purple-300 disabled:cursor-not-allowed"
                    >
                        {isUploading ? "Uploading..." : "Upload Video"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default UploadVideoModal;
