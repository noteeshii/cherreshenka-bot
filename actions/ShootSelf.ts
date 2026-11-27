import type { Config } from '#extensions';
import { getRandomNumber } from '#utils';

import type { Context, Action, RewardEvent, PermanentUserStorage } from './types.ts';

export default class ShootSelf implements Action {
  private readonly chance: number;
  private readonly rewardId: string;
  constructor(config: Config) {
    this.chance = config.actions.hitChance;
    this.rewardId = config.rewards.shootSelfId;
  }

  public check(input: string) {
    return input === this.rewardId;
  }

  public async run({ user_login, id, reward }: RewardEvent, { twitch, storage }: Context) {
    const randomNumber = getRandomNumber(1, this.chance);

    const isHit = randomNumber === this.chance;
    const userStorage = storage.getUserPermanent<PermanentUserStorage>(user_login);

    userStorage.shootsSelfCount = (userStorage.shootsSelfCount || 0) + 1;

    if (isHit) {
      userStorage.killsSelfCount = (userStorage.killsSelfCount || 0) + 1;

      await twitch.doAction('UserHitYourself', { user: user_login });
    } else {
      await twitch.doAction('UserMissYourself', { user: user_login });
      await twitch.updateRedemptionStatus(id, reward.id, 'CANCELED');
    }

    storage.setUserPermanent(user_login, userStorage);

    return;
  }
}
