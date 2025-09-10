import { Client, GatewayIntentBits, Events, Collection } from 'discord.js';
import { config, validateConfig } from './config';
import { Database } from './database';
import { SchedulerService } from './services/scheduler';
import { scheduleCreateCommand } from './commands/schedule';
import { scheduleManageCommand } from './commands/recurring';
import { helpCommand } from './commands/help';

class DiscordMessageSchedulerBot {
  private client: Client;
  private database: Database;
  private scheduler: SchedulerService;
  private commands: Collection<string, any>;

  constructor() {
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
      ]
    });

    this.database = new Database(config.supabaseUrl, config.supabaseKey);
    this.scheduler = new SchedulerService(this.client, this.database);
    this.commands = new Collection();

    this.setupCommands();
    this.setupEventHandlers();
  }

  private setupCommands() {
    this.commands.set((scheduleCreateCommand.data as any).name, scheduleCreateCommand);
    this.commands.set((scheduleManageCommand.data as any).name, scheduleManageCommand);
    this.commands.set((helpCommand.data as any).name, helpCommand);
  }

  private setupEventHandlers() {
    this.client.once(Events.ClientReady, (readyClient) => {
      console.log(`Ready! Logged in as ${readyClient.user.tag}`);
      this.scheduler.start();
      this.registerSlashCommands();
    });

    this.client.on(Events.InteractionCreate, async (interaction) => {
      if (!interaction.isChatInputCommand()) return;

      const command = this.commands.get(interaction.commandName);
      if (!command) {
        console.error(`No command matching ${interaction.commandName} was found.`);
        return;
      }

      try {
        await command.execute(interaction, this.database);
      } catch (error) {
        console.error('Error executing command:', error);
        
        const errorMessage = {
          content: 'There was an error while executing this command!',
          ephemeral: true
        };

        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(errorMessage);
        } else {
          await interaction.reply(errorMessage);
        }
      }
    });

    this.client.on(Events.Error, (error) => {
      console.error('Discord client error:', error);
    });

    this.client.on(Events.Warn, (warning) => {
      console.warn('Discord client warning:', warning);
    });
  }

  private async registerSlashCommands() {
    try {
      console.log('Started refreshing application (/) commands.');

      const commandsToRegister = this.commands.map((command: any) => command.data.toJSON());

      // Register commands globally
      await this.client.application?.commands.set(commandsToRegister);

      console.log('Successfully reloaded application (/) commands.');
    } catch (error) {
      console.error('Error registering slash commands:', error);
    }
  }

  public async start() {
    // Validate configuration
    if (!validateConfig()) {
      console.error('Invalid configuration. Please check your environment variables.');
      process.exit(1);
    }

    try {
      await this.client.login(config.token);
    } catch (error) {
      console.error('Failed to login:', error);
      process.exit(1);
    }
  }

  public async stop() {
    console.log('Shutting down bot...');
    this.scheduler.stop();
    await this.client.destroy();
  }
}

// Create and start the bot
const bot = new DiscordMessageSchedulerBot();

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('Received SIGINT, shutting down gracefully...');
  await bot.stop();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Received SIGTERM, shutting down gracefully...');
  await bot.stop();
  process.exit(0);
});

// Start the bot
bot.start().catch((error) => {
  console.error('Failed to start bot:', error);
  process.exit(1);
});

export default bot;
