import { useEffect } from "react";
import type { ReactNode } from "react";
import SimpleHeader from "../SimpleHeader";
import { Link } from "react-router-dom";


interface InfoPageLayoutProps {
    title: string;
    subtitle: string;
    children: ReactNode;
}

function InfoPageLayout({ title, subtitle, children }: InfoPageLayoutProps) {

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);


    return (
        <div className="min-h-screen bg-[#FAF9FF] text-gray-800 flex flex-col text-left">

            {/* Header */}
            <SimpleHeader />

            {/* Main Content */}
            <main className="flex-1 w-full max-w-4xl mx-auto px-5 py-10 sm:py-14 text-left">

                {/* Page Heading */}
                <div className="mb-8 w-full text-left">
                    <h1 className="text-2xl sm:text-3xl font-bold
                        tracking-tight text-gray-900 text-left">
                        {title}
                    </h1>

                    <p className="text-sm sm:text-base text-gray-500
                        mt-2 leading-relaxed text-left">
                        {subtitle}
                    </p>
                </div>

                {/* Content */}
                <div className="w-full bg-white rounded-xl border border-purple-100
                    shadow-sm p-6 sm:p-9 text-left">
                    {children}
                </div>

            </main>

            {/* Footer */}
            <footer className="bg-white border-t border-purple-100">
                <div className="max-w-6xl mx-auto px-5 py-6
                    flex flex-col sm:flex-row items-start sm:items-center
                    justify-between gap-4">

                    <p className="text-xs text-gray-400 text-left">
                        © {new Date().getFullYear()} NerdsHub
                    </p>

                    <nav className="flex items-center gap-6 text-sm text-gray-500">
                        <Link to="/about" className="hover:text-purple-600 transition-colors">
                            About
                        </Link>
                        <Link to="/privacy" className="hover:text-purple-600 transition-colors">
                            Privacy
                        </Link>
                        <Link to="/terms" className="hover:text-purple-600 transition-colors">
                            Terms
                        </Link>
                    </nav>
                </div>
            </footer>

        </div>
    );
}

export default InfoPageLayout;
