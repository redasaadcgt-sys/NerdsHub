
import { useState } from "react";
import { getImageUrl } from "../utils/imageUrl";

interface AvatarProps {
    src?: string | null;
    name: string;
    size?: number;
    mobileSize?: number;
    onClick?: () => void;
}

function Avatar({
    src,
    name,
    size = 40,
    mobileSize,
    onClick,
}: AvatarProps) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);

    const hasImageError = !!src && failedSrc === src;

    const firstLetter = name.trim().charAt(0).toUpperCase();

    const avatarStyle = {
        width: size,
        height: size,
        ...(mobileSize !== undefined && {
            "--mobile-size": `${mobileSize}px`,
        }),
    } as React.CSSProperties;

    const responsiveClass =
        mobileSize !== undefined ? "responsive-avatar" : "";

    const clickableClass = onClick
        ? "cursor-pointer hover:ring-2 hover:ring-purple-400 transition"
        : "";

    if (!src || hasImageError) {
        return (
            <div
                onClick={onClick}
                className={`rounded-full shrink-0 flex items-center justify-center bg-purple-600 text-white font-semibold ${responsiveClass} ${clickableClass}`}
                style={{
                    ...avatarStyle,
                    fontSize: size * 0.4,
                }}
                aria-label={name}
            >
                {firstLetter}
            </div>
        );
    }

    return (
        <img
            src={getImageUrl(src)}
            alt={name}
            onClick={onClick}
            onError={() => setFailedSrc(src)}
            className={`rounded-full object-cover shrink-0 ${responsiveClass} ${clickableClass}`}
            style={avatarStyle}
        />
    );
}

export default Avatar;
