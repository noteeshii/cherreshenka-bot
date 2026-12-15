export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'error';

export type StickerEffect = 'none' | 'foil' | 'holographic' | 'polychrome' | 'gold';

export type HalloweenStickerEffect = 'none' | 'spider' | 'ghosts' | 'pumpkin';

export type NewYearStickerEffect = 'gift' | 'snowman' | 'reindeer' | 'tree';

export type OverlayTheme = 'default' | 'halloween' | 'new_year';

export type UserRole = 'channelOwner' | 'moderator' | 'vip' | 'subscriber' | 'follower';

export type Sticker = {
  id: number;
  syncId: string;
  author: string;
  text: string;
  content?: MessageFragment[];
  color: string;
  x: number;
  y: number;
  rotation: number;
  leaving: boolean;
  pinned: boolean;
  effect: StickerEffect;
  halloweenEffect: HalloweenStickerEffect;
  newYearEffect: NewYearStickerEffect;
  newYearTrim: 'snowflakes' | 'garland';
  roles: UserRole[];
  customRewardId?: string | null;
};

export type MessageFragment =
  | { type: 'text'; text: string }
  | {
      type: 'emote';
      provider: 'twitch' | '7tv';
      id: string;
      code: string;
      url: string;
      width?: number;
      height?: number;
    };

export type OverlaySettings = {
  channel: string;
  lifetime: number;
  rewardMode: boolean;
  safeTop: number;
  safeRight: number;
  safeBottom: number;
  safeLeft: number;
  safeAreaExcluded: boolean;
  theme: OverlayTheme;
};

export type OverlayProfile = {
  id: string;
  name: string;
  updatedAt: number;
  settings: OverlaySettings;
  clientCount?: number;
};
