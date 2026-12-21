export interface VideoViewProgressResponse {
    sessionId: string;
    isCounted: boolean;
}

export interface UpdateVideoViewProgressResponse {
    isCounted: boolean;
    watchedSeconds: number;
    views: number;
}