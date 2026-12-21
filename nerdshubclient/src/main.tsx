import React from "react";
import ReactDOM from "react-dom/client";
import { AuthProvider } from "./context/auth/AuthProvider";
import { SearchProvider } from "./context/search/SearchProvider";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <SearchProvider>
                    <App />
                </SearchProvider>
            </AuthProvider>
        </BrowserRouter>
    </React.StrictMode>
);