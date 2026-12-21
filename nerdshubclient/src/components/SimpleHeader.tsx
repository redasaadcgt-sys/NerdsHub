import { assets } from "../config/config";
import { Link } from "react-router-dom";
import { HomeIcon } from "./Icons";

function SimpleHeader() {
    return (
        <header className="bg-white border-b border-purple-100">
            <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">

                <Link to="/" className="flex items-center gap-2 shrink-0">
                    <img
                        src={assets.logo}
                        alt="NerdsHub"
                        className="w-7 h-7 object-contain"
                    />

                    <span className="text-black text-xl font-bold tracking-tight">
                        Nerds<span className="text-purple-500">Hub</span>
                    </span>
                </Link>

                <Link
                    to="/"
                    className="group flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-purple-600 transition-colors"
                >
                    <HomeIcon />
                    Home
                </Link>

            </div>
        </header>
    );
}

export default SimpleHeader;
