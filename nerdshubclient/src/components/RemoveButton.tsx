
interface RemoveButtonProps {
    onClick: () => void;
    label?: string;
    className?: string;
}

function RemoveButton({
    onClick,
    label = "Remove",
    className = "",
}: RemoveButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            title={label}
            className={`absolute top-2 right-2 z-10 w-6 h-6 flex items-center justify-center rounded-full bg-black/50 text-white text-sm leading-none hover:bg-black/70 transition-colors ${className}`}
        >
            <span className="-translate-y-[1px]">×</span>
        </button>
    );
}

export default RemoveButton;
