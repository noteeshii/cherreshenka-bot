import type {
  Music,
  Twitch,
  Config,
  Logger,
  Storage,
  Donation,
  Overlay,
  StreamerChatMessage,
  StreamerDeletedMessage,
  RewardRedemption,
  Auction,
} from '#extensions';
import {
  type Action,
  type CommandEvent,
  PauseCurrentTrack,
  ResumeCurrentTrack,
  SendCurrentTrack,
  SendTracksQueue,
  SendTracksQueueSize,
  SetTracksVolume,
  SkipCurrentTrack,
  AddTrackToQueue,
  RemoveTrackFromQueue,
  LikeCurrentTrack,
  DislikeCurrentTrack,
  ShootUser,
  ShootSelf,
  SendShootsStat,
  SendShootLeaders,
  SendDonateMessage,
  RedeemBasicSticker,
  RedeemPinnedSticker,
  SendStickerToOverlay,
  TrickOrTreat,
  UseSweet,
  AddLot
} from '#actions';

// Streamer.bot may pass Unicode format characters (for example U+034F) after
// a command argument. They look like spaces but String.prototype.trim() does
// not remove them.
const trimMessage = (message: string) =>
  message.replace(
    /^[\s\p{Default_Ignorable_Code_Point}]+|[\s\p{Default_Ignorable_Code_Point}]+$/gu,
    '',
  );

export class Bot {
  private readonly actions: Action[];
  private readonly twitch: Twitch;
  private readonly music: Music;
  private readonly config: Config;
  private readonly logger: Logger;
  private readonly storage: Storage;
  private readonly overlay: Overlay;
  private readonly auction: Auction;

  constructor(
    twitch: Twitch,
    config: Config,
    music: Music,
    logger: Logger,
    storage: Storage,
    overlay: Overlay,
    auction: Auction,
  ) {
    this.twitch = twitch;
    this.music = music;
    this.config = config;
    this.logger = logger;
    this.storage = storage;
    this.overlay = overlay;
    this.auction = auction;

    this.actions = [
      new PauseCurrentTrack(),
      new ResumeCurrentTrack(),
      new SendCurrentTrack(),
      new SendTracksQueue(),
      new SendTracksQueueSize(),
      new SetTracksVolume(),
      new SkipCurrentTrack(),
      new AddTrackToQueue(this.config),
      new RemoveTrackFromQueue(),
      new LikeCurrentTrack(),
      new DislikeCurrentTrack(),
      new ShootUser(this.config),
      new ShootSelf(this.config),
      new SendShootsStat(),
      new SendShootLeaders(),
      new SendDonateMessage(),
      new RedeemBasicSticker(this.config),
      new RedeemPinnedSticker(this.config),
      new SendStickerToOverlay(),
      new TrickOrTreat(),
      new UseSweet(),
      new AddLot()
    ];
  }

  async onMessage(payload: StreamerChatMessage) {
    const messageLogger = this.logger.withContext('Message');

    messageLogger.debug(`Starting: SendStickerToOverlay`);

    const action = this.actions.find((action) => action.check('SendStickerToOverlay'));

    if (!action) {
      messageLogger.debug(`Action not found: SendStickerToOverlay`);

      return;
    }

    await action.run(payload, {
      twitch: this.twitch,
      music: this.music,
      logger: messageLogger,
      storage: this.storage,
      overlay: this.overlay,
      auction: this.auction,
    });

    messageLogger.debug(`Completed: SendStickerToOverlay`);
  }

  async onDeleteMessage(payload: StreamerDeletedMessage) {
    this.overlay.onDeleteMessage(payload);
  }

  async onCommand(payload: CommandEvent) {
    const commandLogger = this.logger.withContext('Command');

    commandLogger.debug(`Starting: ${payload.name}`);

    const action = this.actions.find((action) => action.check(payload.name));

    if (!action) {
      commandLogger.debug(`Action not found: ${payload.name}`);

      return;
    }

    await action.run(
      { ...payload, message: trimMessage(payload.message) },
      {
        twitch: this.twitch,
        music: this.music,
        logger: commandLogger,
        storage: this.storage,
        overlay: this.overlay,
        auction: this.auction,
      },
    );

    commandLogger.debug(`Completed: ${payload.name}`);
  }

  async onReward(reward: RewardRedemption): Promise<void> {
    const rewardLogger = this.logger.withContext('Reward');

    rewardLogger.debug(`Starting action: ${reward.reward.title}`);

    if (!reward?.id || !reward.reward?.id || reward.status?.toLowerCase() === 'canceled') {
      rewardLogger.debug(`Not enough data: ${reward}`);

      return;
    }

    const action = this.actions.find((action) => action.check(reward.reward.id));

    if (!action) {
      rewardLogger.debug(`Action not found: ${reward.reward.title}`);

      return;
    }

    await action.run(reward, {
      twitch: this.twitch,
      music: this.music,
      logger: rewardLogger,
      storage: this.storage,
      overlay: this.overlay,
      auction: this.auction,
    });

    rewardLogger.debug(`Completed: ${reward.reward.title}`);
  }

  async onDonate(donate: Donation) {
    const donateLogger = this.logger.withContext('Donate');

    donateLogger.debug(`Starting: SendDonateMessage`);

    const action = this.actions.find((action) => action.check('SendDonateMessage'));

    if (!action) {
      donateLogger.debug(`Action not found: SendDonateMessage`);

      return;
    }

    await action.run(donate, {
      twitch: this.twitch,
      music: this.music,
      logger: donateLogger,
      storage: this.storage,
      overlay: this.overlay,
      auction: this.auction,
    });

    donateLogger.debug(`Completed: SendDonateMessage`);
  }
}
