import { useState, type ReactNode } from "react";
import { SearchContext } from "./SearchContext";

export const SearchProvider = ({ children }: { children: ReactNode }) => {
    const [search, setSearch] = useState("");
    const [submittedSearch, setSubmittedSearch] = useState("");

    return (
        <SearchContext.Provider
            value={{
                search,
                setSearch,
                submittedSearch,
                setSubmittedSearch,
            }}
        >
            {children}
        </SearchContext.Provider>
    );
};