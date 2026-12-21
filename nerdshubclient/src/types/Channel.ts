
export interface Channel {
    id: number;
    channelName: string;
    description: string | null;
    avatarUrl: string | null;
    bannerUrl: string | null;
    isPublic: boolean;
    allowComments: boolean;
    createdAt: string;
    userId: number;
}

export const initChannel = (): Channel => ({
    id: 0,
    channelName: "",
    description: null,
    avatarUrl: null,
    bannerUrl: null,
    isPublic: true,
    allowComments: true,
    createdAt: new Date().toISOString(),
    userId: 0,
});


export interface CreateChannelDto {
    channelName: string;
    description?: string | null;
    avatar?: File | null;
    banner?: File | null;
    isPublic: boolean;
    allowComments: boolean;
}


export interface UpdateChannelDto {
    channelName?: string;
    description?: string | null;
    avatar?: File | null;
    banner?: File | null;
    removeAvatar?: boolean;
    removeBanner?: boolean;
    isPublic?: boolean;
    allowComments?: boolean;
}
