
interface UpdateVideoVisibilityModalProps {
    isPublic: boolean;
    isUpdating: boolean;
    hasChanges: boolean;
    onToggle: () => void;
    onSave: () => void;
    onCancel: () => void;
}

function UpdateVideoVisibilityModal({
    isPublic,
    isUpdating,
    hasChanges,
    onToggle,
    onSave,
    onCancel
}: UpdateVideoVisibilityModalProps) {
    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
            onClick={(e) => {
                e.stopPropagation();
                onCancel();
            }}
        >
            <div
                className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="text-lg font-semibold text-gray-900">
                    Video visibility
                </h2>

                <p className="mt-2 text-sm text-gray-600">
                    Choose who can watch this video.
                </p>

                <div className="mt-5 flex items-center justify-between">
                    <div className="text-left">
                        <p className="font-medium text-gray-800">
                            {isPublic ? "Public" : "Private"}
                        </p>

                        <p className="text-xs text-gray-500">
                            {isPublic
                                ? "Everyone can watch this video."
                                : "Only you can watch this video."}
                        </p>
                    </div>

                    <button
                        type="button"
                        role="switch"
                        aria-checked={isPublic}
                        onClick={onToggle}
                        className={`flex h-6 w-11 items-center rounded-full p-1 transition-colors ${isPublic
                                ? "bg-purple-600 justify-end"
                                : "bg-gray-300 justify-start"
                            }`}
                    >
                        <span className="h-4 w-4 rounded-full bg-white shadow-sm" />
                    </button>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isUpdating}
                        className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={onSave}
                        disabled={isUpdating || !hasChanges}
                        className="action-button bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium"
                    >
                        {isUpdating ? "Saving..." : "Save"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default UpdateVideoVisibilityModal;
