import { assets } from "../config/config";
function NotFoundPage() {
    return (
        <div className="relative min-h-screen h-screen overflow-hidden flex items-center justify-center bg-[#fcfbff] px-5 py-4">

            {/* Background glow */}
            <div className="absolute -top-32 -right-32 h-80 w-80 rounded-full bg-purple-200/40 blur-[100px]" />
            <div className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-violet-200/40 blur-[100px]" />

            {/* Subtle dotted background */}
            <div
                className="absolute inset-0 opacity-[0.035]"
                style={{
                    backgroundImage: "radial-gradient(#7c3aed 1px, transparent 1px)",
                    backgroundSize: "26px 26px",
                }}
            />

            {/* Centered content */}
            <div className="relative z-10 w-full max-w-xl mx-auto -mt-12 flex flex-col items-center justify-center text-center">

                {/* Logo */}
                <img
                    src={assets.logo404}
                    alt="Logo"
                    className="mx-auto -mb-10 w-80 h-64 sm:w-[26rem] sm:h-72 object-contain"
                />

                {/* Purple 404 */}
                <h1
                    className="mx-auto text-[8rem] sm:text-[10rem] md:text-[12rem] lg:text-[14rem] font-black tracking-[-0.09em] leading-[0.65] whitespace-nowrap"
                    style={{
                        fontFamily: "Georgia, 'Times New Roman', serif",
                        color: "#5F2A8C",
                        WebkitTextFillColor: "#5F2A8C",
                    }}
                >
                    404
                </h1>

                {/* Heading */}
                <h2 className="mx-auto mt-4 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                    Oops! You've lost your way.
                </h2>

                {/* Description */}
                <p className="mx-auto mt-3 max-w-sm text-sm sm:text-base leading-relaxed text-gray-500">
                    The page you're looking for doesn't exist,
                    may have been moved, or is no longer available.
                </p>

                {/* Back home button */}
                <a
                    href="/"
                    className="group mx-auto mt-7 inline-flex items-center justify-center gap-3 rounded-xl bg-purple-600 px-9 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-300/30"
                >
                    <span className="inline-block transition-transform duration-300 group-hover:-translate-x-1">
                        ←
                    </span>
                    Back to Home
                </a>

            </div>
        </div>
    );
}

export default NotFoundPage;
