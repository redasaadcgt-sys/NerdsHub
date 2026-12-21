import './App.css';
import { Routes, Route } from 'react-router-dom';

import PublicRoute from "./routes/PublicRoute";
import ProtectedRoute from "./routes/ProtectedRoute";

import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import VideoPage from "./pages/VideoPage";
import ChannelPage from "./pages/ChannelPage";
import CreatorsPage from "./pages/CreatorsPage";
import SettingsPage from "./pages/SettingsPage";

import AboutPage from "./pages/InfoPage/AboutPage";
import PrivacyPage from "./pages/InfoPage/PrivacyPage";
import TermsPage from "./pages/InfoPage/TermsPage";

import NotFoundPage from "./pages/NotFoundPage";

function App() {
    return (
        <Routes>
            {/* Login / Signup */}
            <Route element={<PublicRoute />}>
                <Route path="/auth" element={<AuthPage />} />
            </Route>

            {/* Public pages */}
            <Route path="/" element={<HomePage />} />
            <Route path="/channel/:id" element={<ChannelPage />} />
            <Route path="/video/:id" element={<VideoPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />

            {/* Protected pages */}
            <Route element={<ProtectedRoute />}>
                <Route path="/creators" element={<CreatorsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    );
}

export default App;