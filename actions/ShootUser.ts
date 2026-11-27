import type { Config } from '#extensions';
import { getRandomNumber } from '#utils';

import type { Context, Action, RewardEvent, PermanentUserStorage } from './types.ts';

export default class ShootUser implements Action {
  private readonly chance: number;
  private readonly rewardId: string;

  constructor(config: Config) {
    this.chance = config.actions.hitChance;
    this.rewardId = config.rewards.shootUserId;
  }

  public check(input: string) {
    return input === this.rewardId;
  }

  public async run(
    { user_input: targetUserName, user_login: userName, id, reward }: RewardEvent,
    { twitch, storage }: Context
  ) {
    const randomNumber = getRandomNumber(1, this.chance);
    const parsed = targetUserName.startsWith('@')
      ? (targetUserName?.replace('@', '').toLowerCase().trim() ?? null)
      : (targetUserName?.toLowerCase().trim() ?? null);

    const isHit = randomNumber === this.chance;
    const userStorage = storage.getUserPermanent<PermanentUserStorage>(userName);

    if (parsed === userName) {
      await twitch.updateRedemptionStatus(id, reward.id, 'CANCELED');
      await twitch.sendMessage(
        `@${userName}, ты неправильно используешь награду, укажи другого пользователя. Баллы возвращены.`
      );

      return;
    }

    const targetUser = await twitch.getUser(parsed).catch(async (err) => {
      console.error(err);

      return null;
    });

    if (!targetUser) {
      await twitch.updateRedemptionStatus(id, reward.id, 'CANCELED');
      await twitch.sendMessage(
        `@${userName}, указанный пользователь "${targetUserName}" не найден. Баллы возвращены.`
      );

      return;
    }

    userStorage.shootsCount = (userStorage.shootsCount || 0) + 1;

    if (targetUser.isModerator) {
      if (isHit) {
        userStorage.deathsCount = (userStorage.deathsCount || 0) + 1;

        await twitch.doAction('UserHitModerator', { user: userName, targetUser: targetUser.name });

        storage.setUserPermanent(userName, userStorage);

      } else {
        await twitch.updateRedemptionStatus(id, reward.id, 'CANCELED');
        await twitch.doAction('UserMissOtherUser', { user: userName, targetUser: targetUser.name });
      }

      return;
    }

    const targetStorage = storage.getUserPermanent<PermanentUserStorage>(parsed);

    if (isHit) {
      userStorage.killsCount = (userStorage.killsCount || 0) + 1;
      targetStorage.deathsCount = (targetStorage.deathsCount || 0) + 1;

      await twitch.doAction('UserHitOtherUser', { user: userName, targetUser: targetUser.name });
    } else {
      await twitch.updateRedemptionStatus(id, reward.id, 'CANCELED');
      await twitch.doAction('UserMissOtherUser', { user: userName, targetUser: targetUser.name });
    }

    storage.setUserPermanent(parsed, targetStorage);
    storage.setUserPermanent(userName, userStorage);
  }
}
