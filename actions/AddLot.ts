import type { Context, Action, CommandEvent } from './types.ts';

export default class AddLot implements Action {
  private get name() {
    return this.constructor.name;
  }

  public check(input: string) {
    return input === this.name;
  }

  public async run({ user, message }: CommandEvent, { twitch, auction }: Context) {
    await auction.addLot({ message, cost: 1000, username: user.name });

    await twitch.sendMessage(`✅ @${user.name} твой лот "${message}" был предложен в аукцион!`);
  }
}
