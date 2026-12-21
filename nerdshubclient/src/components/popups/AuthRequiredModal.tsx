import { useNavigate } from "react-router-dom";
import { UserIcon } from "../Icons"
interface AuthRequiredModalProps {
    onClose: () => void;
}

function AuthRequiredModal({ onClose }: AuthRequiredModalProps) {
    const navigate = useNavigate();

    const handleLogin = () => {
        onClose();
        navigate("/auth");
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-7 shadow-2xl text-center">
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-purple-100 text-purple-700 text-2xl">
                    <UserIcon/>
                </div>

                <h2 className="text-xl font-bold text-gray-900 mb-2">
                    Login Required
                </h2>

                <p className="text-sm text-gray-500 leading-relaxed mb-6">
                    You need to be logged in to continue with this action.
                    Log in to access all the features of NerdsHub.
                </p>

                <button
                    onClick={handleLogin}
                    className="w-full rounded-xl bg-purple-600 py-3 text-sm font-semibold text-white hover:bg-purple-700 transition-colors"
                >
                    Go to Login
                </button>

                <button
                    onClick={onClose}
                    className="mt-3 w-full rounded-xl py-2.5 text-sm font-medium text-gray-500 hover:text-gray-800 transition-colors"
                >
                    Maybe Later
                </button>
            </div>
        </div>
    );
}

export default AuthRequiredModal;