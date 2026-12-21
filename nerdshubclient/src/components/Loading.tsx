interface LoadingProps {
    message?: string;
    fullScreen?: boolean;
}

export default function Loading({
    message = "Loading...",
    fullScreen = false,
}: LoadingProps) {
    return (
        <div
            className={`flex flex-col items-center justify-center gap-3 ${fullScreen ? "min-h-screen w-full" : "w-full py-10"
                }`}
        >
            <div className="relative h-10 w-10">
                <div className="absolute inset-0 rounded-full border-4 border-purple-200" />
                <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-purple-600" />
            </div>

            {message && (
                <p className="text-sm font-medium text-gray-500">
                    {message}
                </p>
            )}
        </div>
    );
}