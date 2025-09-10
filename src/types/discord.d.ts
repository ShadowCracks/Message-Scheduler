declare module 'discord.js' {
  export class Client {
    guilds: any;
    application: any;
    user: any;
    constructor(options: any);
    login(token: string): Promise<string>;
    destroy(): Promise<void>;
    once(event: string, listener: (...args: any[]) => void): this;
    on(event: string, listener: (...args: any[]) => void): this;
  }

  export interface ChatInputCommandInteraction {
    user: any;
    guild: any;
    guildId: string;
    channel: any;
    options: any;
    commandName: string;
    replied: boolean;
    deferred: boolean;
    client: any;
    reply(options: any): Promise<any>;
    followUp(options: any): Promise<any>;
    isChatInputCommand(): boolean;
  }

  export class SlashCommandBuilder {
    name: string;
    constructor();
    setName(name: string): this;
    setDescription(description: string): this;
    addSubcommand(callback: (subcommand: any) => any): this;
    addStringOption(callback: (option: any) => any): this;
    addChannelOption(callback: (option: any) => any): this;
    setDefaultMemberPermissions(permissions: any): this;
    toJSON(): any;
  }

  export class EmbedBuilder {
    constructor();
    setColor(color: number): this;
    setTitle(title: string): this;
    setDescription(description: string): this;
    addFields(...fields: any[]): this;
    setTimestamp(timestamp?: Date): this;
    setFooter(footer: any): this;
  }

  export class Collection<K = string, V = any> {
    constructor();
    set(key: K, value: V): this;
    get(key: K): V | undefined;
    map<T>(fn: (value: V, key: K, collection: this) => T): T[];
  }

  export interface TextChannel {
    id: string;
    name: string;
    send(options: any): Promise<any>;
    isTextBased(): boolean;
  }

  export const GatewayIntentBits: {
    Guilds: number;
    GuildMessages: number;
    MessageContent: number;
  };

  export const Events: {
    ClientReady: string;
    InteractionCreate: string;
    Error: string;
    Warn: string;
  };

  export const PermissionFlagsBits: {
    SendMessages: bigint;
  };
}
