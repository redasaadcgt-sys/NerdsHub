import { useEffect } from "react";
import { TrashIcon } from "../Icons";

interface DeleteConfirmationModalProps {
    title: string;
    description: string;
    onCancel: () => void;
    onConfirm: () => void;
    isDeleting: boolean;
}

const DeleteConfirmationModal = ({
    title,
    description,
    onCancel,
    onConfirm,
    isDeleting,
}: DeleteConfirmationModalProps) => {

    useEffect(() => {
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = "";
        };
    }, []);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[2px] px-4">
            <div className="bg-white w-full max-w-sm rounded-xl shadow-2xl p-5 border border-purple-100">

                {/* Icon */}
                <div className="flex justify-center mb-3">
                    <div className="w-11 h-11 rounded-full bg-purple-100 flex items-center justify-center">
                        <TrashIcon />
                    </div>
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold text-gray-900 text-center">
                    {title}
                </h3>

                {/* Description */}
                <p className="text-sm text-gray-600 text-center mt-1.5 leading-relaxed">
                    {description}
                    <span className="block mt-0.5 text-purple-600 font-medium">
                        This action cannot be undone.
                    </span>
                </p>

                {/* Buttons */}
                <div className="flex items-center gap-3 mt-5">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isDeleting}
                        className="action-button bg-white border border-gray-300 text-gray-800 flex-1 py-2 rounded-lg text-sm font-semibold"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className="action-button bg-purple-600 flex-1 py-2 rounded-lg text-sm font-semibold text-white shadow-sm"
                    >
                        {isDeleting ? "Deleting..." : "Delete"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DeleteConfirmationModal;
