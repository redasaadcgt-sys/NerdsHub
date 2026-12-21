import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSearch } from "../context/search/useSearch";
import Loading from "../components/Loading";
import { searchValidators, validateSearchFields } from "../utils/validations/searchValidation";
import { getTrendingSuggestions } from "../services/videoService";
import type { SearchSuggestion } from "../types/SearchSuggestion";


interface NavbarSearchProps {
    onSearchOpenChange: (isOpen: boolean) => void;
}

interface SearchInputProps {
    search: string;
    setSearch: (value: string) => void;
    loadSuggestions: () => void;
    setOpen: (isOpen: boolean) => void;
    onSearchSubmit: (
        event: React.KeyboardEvent<HTMLInputElement>
    ) => void;
    autoFocus?: boolean;
    className?: string;
}

function SearchInput({
    search,
    setSearch,
    loadSuggestions,
    setOpen,
    onSearchSubmit,
    autoFocus = false,
    className = "",
}: SearchInputProps) {
    return (
        <input
            autoFocus={autoFocus}
            type="text"
            value={search}
            onChange={(event) => {
                const value = event.target.value;
                setSearch(value);
                setOpen(true);
            }}
            onFocus={() => {
                loadSuggestions();
                setOpen(true);
            }}
            onKeyDown={onSearchSubmit}
            placeholder="Search videos..."
            className={className}
        />
    );
}

function SearchIcon() {
    return (
        <span
            className="absolute left-4 top-[45%]
                -translate-y-1/2 text-gray-500 text-2xl"
        >
            ⌕
        </span>
    );
}

function NavbarSearch({
    onSearchOpenChange,
}: NavbarSearchProps) {

    const { search, setSearch, submittedSearch, setSubmittedSearch } = useSearch();

    const navigate = useNavigate();
    const location = useLocation();

    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

    const desktopSearchRef = useRef<HTMLDivElement>(null);
    const mobileSearchRef = useRef<HTMLDivElement>(null);
    const mobileToggleRef = useRef<HTMLButtonElement>(null);

    const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
    const [suggestionsLoading, setSuggestionsLoading] = useState(false);
    const [suggestionsError, setSuggestionsError] = useState("");
    const suggestionsFetched = useRef(false);

    const filteredSuggestions = suggestions.filter((suggestion) =>
        suggestion.title.toLowerCase().includes(search.toLowerCase())
    );

    const setOpen = (next: boolean) => {
        setIsSearchOpen(next);
        onSearchOpenChange(next);
    };

    const handleMobileToggle = () => {
        if (isMobileSearchOpen) {
            setIsMobileSearchOpen(false);
            setOpen(false);
        } else {
            setIsMobileSearchOpen(true);
        }
    };

    const submitSearch = (query = search) => {
        const trimmedQuery = query.trim();

        const errors = validateSearchFields(
            { query: trimmedQuery },
            { query: searchValidators.query }
        );

        if (Object.keys(errors).length > 0) {
            console.log(errors.query);
            return;
        }

        setSearch(trimmedQuery);
        setOpen(false);
        setIsMobileSearchOpen(false);

        if (trimmedQuery === submittedSearch.trim()) {
            navigate("/?tab=Search");
            return;
        }

        setSubmittedSearch(trimmedQuery);

        navigate("/?tab=Search");
    };

    const handleSearchSubmit = (
        event: React.KeyboardEvent<HTMLInputElement>
    ) => {
        if (event.key === "Enter") {
            submitSearch();
        }
    };

    const loadSuggestions = async () => {
        if (suggestionsFetched.current || suggestionsLoading) return;

        try {
            setSuggestionsLoading(true);
            setSuggestionsError("");

            const data = await getTrendingSuggestions();

            setSuggestions(data);
            suggestionsFetched.current = true;
        } catch (error) {
            console.error("Failed to load suggestions:", error);
            setSuggestionsError("Failed to load suggestions.");
        } finally {
            setSuggestionsLoading(false);
        }
    };

    useEffect(() => {
        if (!isSearchOpen) return;

        function handleClickOutside(event: MouseEvent) {
            const target = event.target as Node;

            const insideDesktop = desktopSearchRef.current?.contains(target) ?? false;
            const insideMobile = mobileSearchRef.current?.contains(target) ?? false;
            const insideToggle = mobileToggleRef.current?.contains(target) ?? false;

            if (!insideDesktop && !insideMobile && !insideToggle) {
                setIsSearchOpen(false);
                onSearchOpenChange(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isSearchOpen, onSearchOpenChange]);

    useEffect(() => {
        if (location.pathname !== "/") {
            setSearch("");
            setSubmittedSearch("");
        }
    }, [location.pathname, setSearch, setSubmittedSearch]);

    const renderSuggestions = () => (
        <div
            className="absolute top-full left-0 right-0 mt-2
            bg-white rounded-xl shadow-xl border border-gray-200
            z-[60] max-h-[60vh] overflow-y-auto overscroll-contain
            [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
            <div className="px-4 pt-3 pb-10">
                <p className="text-xs font-semibold text-gray-400
                uppercase tracking-wider mb-2">
                    Suggestions
                </p>

                {suggestionsLoading ? (
                    <Loading message="Loading suggestions..." />
                ) : suggestionsError ? (
                    <p className="text-sm text-red-500 py-3 px-3">
                        {suggestionsError}
                    </p>
                ) : filteredSuggestions.length > 0 ? (
                    filteredSuggestions.map((suggestion) => (
                        <button
                            key={suggestion.id}
                            type="button"
                            onClick={() => submitSearch(suggestion.title)}
                            className="w-full flex items-center gap-3
                            px-3 py-3 rounded-lg text-left
                            text-gray-700 hover:bg-gray-100
                            transition"
                        >
                            <span className="text-gray-400 text-lg">⌕</span>
                            <span className="text-sm truncate">
                                {suggestion.title}
                            </span>
                        </button>
                    ))
                ) : (
                    <p className="text-sm text-gray-400 py-3 px-3">
                        No suggestions found.
                    </p>
                )}
            </div>
        </div>
    );

    const renderClearButton = () =>
        search.trim().length > 0 && (
            <button
                type="button"
                onClick={() => {
                    setSearch("");
                    loadSuggestions();
                    setOpen(true);
                }}
                className="absolute right-4 top-1/2
                -translate-y-1/2 text-gray-400
                hover:text-purple-500 text-xl transition"
                aria-label="Clear search"
            >
                ×
            </button>
        );

    return (
        <>
            {/* Desktop Search */}
            <div
                ref={desktopSearchRef}
                className="hidden md:flex flex-1 max-w-xl relative z-50"
            >
                <SearchIcon />

                <SearchInput
                    search={search}
                    setSearch={setSearch}
                    loadSuggestions={loadSuggestions}
                    setOpen={setOpen}
                    onSearchSubmit={handleSearchSubmit}
                    className="w-full h-11 pl-11 pr-11 rounded-xl
                        bg-white border border-white/5 text-gray-800
                        placeholder-gray-500 outline-none
                        focus:border-purple-500 transition"
                />

                {renderClearButton()}

                {isSearchOpen && renderSuggestions()}
            </div>

            {/* Mobile Search Toggle */}
            <button
                ref={mobileToggleRef}
                type="button"
                onClick={handleMobileToggle}
                className="text-gray-800 text-3xl md:hidden
                    hover:text-purple-500 transition"
                aria-label="Toggle search"
                aria-expanded={isMobileSearchOpen}
            >
                ⌕
            </button>

            {/* Mobile Search Bar */}
            {isMobileSearchOpen && (
                <div
                    ref={mobileSearchRef}
                    className="md:hidden absolute top-full left-0 right-0
                        z-50 bg-white p-4 shadow-xl border-t border-gray-200"
                >
                    <div className="relative">

                        <SearchIcon />

                        <SearchInput
                            autoFocus
                            search={search}
                            setSearch={setSearch}
                            loadSuggestions={loadSuggestions}
                            setOpen={setOpen}
                            onSearchSubmit={handleSearchSubmit}
                            className="w-full h-11 pl-11 pr-11
                                rounded-xl bg-gray-100 text-gray-800
                                placeholder-gray-500 outline-none
                                focus:ring-2 focus:ring-purple-500"
                        />

                        {renderClearButton()}
                    </div>

                    {isSearchOpen && renderSuggestions()}
                </div>
            )}
        </>
    );
}

export default NavbarSearch;