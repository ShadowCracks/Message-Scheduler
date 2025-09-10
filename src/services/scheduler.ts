import * as cron from 'node-cron';
import { Client, TextChannel } from 'discord.js';
import { Database } from '../database';

export class SchedulerService {
  private client: Client;
  private database: Database;
  private checkInterval: NodeJS.Timeout | null = null;
  private recurringJobs: Map<string, cron.ScheduledTask> = new Map();

  constructor(client: Client, database: Database) {
    this.client = client;
    this.database = database;
  }

  start() {
    console.log('Starting scheduler service...');
    
    // Check for pending scheduled messages every minute
    this.checkInterval = setInterval(() => {
      this.processPendingMessages();
    }, 60000); // 60 seconds

    // Load and start recurring schedules
    this.loadRecurringSchedules();
  }

  stop() {
    console.log('Stopping scheduler service...');
    
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }

    // Stop all recurring jobs
    this.recurringJobs.forEach((job) => {
      job.stop();
    });
    this.recurringJobs.clear();
  }

  private async processPendingMessages() {
    try {
      const pendingMessages = await this.database.getPendingScheduledMessages();
      
      for (const message of pendingMessages) {
        await this.sendScheduledMessage(message);
      }
    } catch (error) {
      console.error('Error processing pending messages:', error);
    }
  }

  private async sendScheduledMessage(scheduledMessage: any) {
    try {
      const guild = this.client.guilds.cache.get(scheduledMessage.guild_id);
      if (!guild) {
        console.error(`Guild not found: ${scheduledMessage.guild_id}`);
        return;
      }

      const channel = guild.channels.cache.get(scheduledMessage.channel_id) as TextChannel;
      if (!channel || !channel.isTextBased()) {
        console.error(`Channel not found or not text-based: ${scheduledMessage.channel_id}`);
        return;
      }

      // Send the message
      await channel.send({
        content: scheduledMessage.message_content,
        embeds: scheduledMessage.embed_data ? [scheduledMessage.embed_data] : undefined
      });

      // Mark as sent
      await this.database.markMessageAsSent(scheduledMessage.id);
      
      console.log(`Sent scheduled message ${scheduledMessage.id} to channel ${channel.name}`);
    } catch (error) {
      console.error(`Error sending scheduled message ${scheduledMessage.id}:`, error);
    }
  }

  private async loadRecurringSchedules() {
    try {
      const recurringSchedules = await this.database.getActiveRecurringSchedules();
      
      for (const schedule of recurringSchedules) {
        this.createRecurringJob(schedule);
      }
      
      console.log(`Loaded ${recurringSchedules.length} recurring schedules`);
    } catch (error) {
      console.error('Error loading recurring schedules:', error);
    }
  }

  private createRecurringJob(schedule: any) {
    try {
      // Validate cron expression
      if (!cron.validate(schedule.cron_expression)) {
        console.error(`Invalid cron expression for schedule ${schedule.id}: ${schedule.cron_expression}`);
        return;
      }

      const job = cron.schedule(schedule.cron_expression, async () => {
        await this.sendRecurringMessage(schedule);
      }, {
        scheduled: true,
        timezone: 'UTC'
      });

      this.recurringJobs.set(schedule.id, job);
      console.log(`Created recurring job for schedule ${schedule.id} with cron: ${schedule.cron_expression}`);
    } catch (error) {
      console.error(`Error creating recurring job for schedule ${schedule.id}:`, error);
    }
  }

  private async sendRecurringMessage(schedule: any) {
    try {
      const guild = this.client.guilds.cache.get(schedule.guild_id);
      if (!guild) {
        console.error(`Guild not found: ${schedule.guild_id}`);
        return;
      }

      const channel = guild.channels.cache.get(schedule.channel_id) as TextChannel;
      if (!channel || !channel.isTextBased()) {
        console.error(`Channel not found or not text-based: ${schedule.channel_id}`);
        return;
      }

      // Send the message
      await channel.send({
        content: schedule.message_content,
        embeds: schedule.embed_data ? [schedule.embed_data] : undefined
      });

      // Update last sent time
      const now = new Date();
      await this.database.updateRecurringScheduleSentTime(schedule.id, now);
      
      console.log(`Sent recurring message ${schedule.id} to channel ${channel.name}`);
    } catch (error) {
      console.error(`Error sending recurring message ${schedule.id}:`, error);
    }
  }

  // Public methods to manage recurring schedules
  public async addRecurringSchedule(scheduleId: string) {
    try {
      const schedule = await this.database.getRecurringSchedule(scheduleId);
      if (schedule && schedule.is_active) {
        this.createRecurringJob(schedule);
      }
    } catch (error) {
      console.error(`Error adding recurring schedule ${scheduleId}:`, error);
    }
  }

  public removeRecurringSchedule(scheduleId: string) {
    const job = this.recurringJobs.get(scheduleId);
    if (job) {
      job.stop();
      this.recurringJobs.delete(scheduleId);
      console.log(`Removed recurring job for schedule ${scheduleId}`);
    }
  }
}
