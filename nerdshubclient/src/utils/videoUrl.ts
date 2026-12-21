import { MUX_BASE_URL } from "../config/config";

export const getVideoUrl = (
    playbackId?: string | null
): string => {
    if (!playbackId) return "";

    return `${MUX_BASE_URL}/${playbackId}.m3u8`;
};