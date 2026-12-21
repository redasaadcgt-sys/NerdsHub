
import { useEffect } from "react";
import { LogoutIcon } from "../Icons";

interface LogoutConfirmationModalProps {
    onCancel: () => void;
    onLogout: () => void;
    isLoggingOut: boolean;
}

const LogoutConfirmationModal = ({
    onCancel,
    onLogout,
    isLoggingOut,
}: LogoutConfirmationModalProps) => {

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
                        <LogoutIcon />
                    </div>
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold text-gray-900 text-center">
                    Log out?
                </h3>

                {/* Description */}
                <p className="text-sm text-gray-600 text-center mt-1.5 leading-relaxed">
                    Are you sure you want to log out?
                    <span className="block mt-0.5 text-purple-600 font-medium">
                        You will need to log in again to access your account.
                    </span>
                </p>

                {/* Buttons */}
                <div className="flex items-center gap-3 mt-5">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isLoggingOut}
                        className="action-button bg-white border border-gray-300 text-gray-800 flex-1 py-2 rounded-lg text-sm font-semibold"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={onLogout}
                        disabled={isLoggingOut}
                        className="action-button bg-purple-600 flex-1 py-2 rounded-lg text-sm font-semibold text-white shadow-sm"
                    >
                        {isLoggingOut ? "Logging out..." : "Log out"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LogoutConfirmationModal;
