import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, PermissionFlagsBits } from 'discord.js';
import { Database } from '../database';
import { parseTimeString, formatScheduledTime, getRelativeTime } from '../utils/time';

export const scheduleCreateCommand = {
  data: (() => {
    const builder = new SlashCommandBuilder()
      .setName('schedule')
      .setDescription('Schedule message commands')
      .addSubcommand((subcommand: any) =>
        subcommand
          .setName('create')
          .setDescription('Schedule a message to be sent later')
          .addStringOption((option: any) =>
            option
              .setName('message')
              .setDescription('The message content to schedule')
              .setRequired(true)
          )
          .addStringOption((option: any) =>
            option
              .setName('time')
              .setDescription('When to send the message (e.g., "in 1 hour", "tomorrow 3pm", "2024-01-01 15:30")')
              .setRequired(true)
          )
          .addChannelOption((option: any) =>
            option
              .setName('channel')
              .setDescription('Channel to send the message to (defaults to current channel)')
              .setRequired(false)
          )
      )
      .addSubcommand((subcommand: any) =>
        subcommand
          .setName('list')
          .setDescription('List your scheduled messages')
      )
      .addSubcommand((subcommand: any) =>
        subcommand
          .setName('delete')
          .setDescription('Delete a scheduled message')
          .addStringOption((option: any) =>
            option
              .setName('id')
              .setDescription('The ID of the scheduled message to delete')
              .setRequired(true)
          )
      )
      .addSubcommand((subcommand: any) =>
        subcommand
          .setName('recurring')
          .setDescription('Create a recurring message schedule')
          .addStringOption((option: any) =>
            option
              .setName('message')
              .setDescription('The message content to schedule')
              .setRequired(true)
          )
          .addStringOption((option: any) =>
            option
              .setName('cron')
              .setDescription('Cron expression (e.g., "0 9 * * 1" for every Monday at 9 AM)')
              .setRequired(true)
          )
          .addChannelOption((option: any) =>
            option
              .setName('channel')
              .setDescription('Channel to send the message to (defaults to current channel)')
              .setRequired(false)
          )
      )
      .setDefaultMemberPermissions(PermissionFlagsBits.SendMessages);
    
    // Add name property for the commands collection
    (builder as any).name = 'schedule';
    return builder;
  })(),

  async execute(interaction: ChatInputCommandInteraction, database: Database) {
    const subcommand = interaction.options.getSubcommand();

    switch (subcommand) {
      case 'create':
        await handleScheduleCreate(interaction, database);
        break;
      case 'list':
        await handleScheduleList(interaction, database);
        break;
      case 'delete':
        await handleScheduleDelete(interaction, database);
        break;
      case 'recurring':
        await handleRecurringCreate(interaction, database);
        break;
      default:
        await interaction.reply({
          content: 'Unknown subcommand.',
          ephemeral: true
        });
    }
  }
};

async function handleScheduleCreate(interaction: ChatInputCommandInteraction, database: Database) {
  const message = interaction.options.getString('message', true);
  const timeString = interaction.options.getString('time', true);
  const channel = interaction.options.getChannel('channel') || interaction.channel;

  if (!channel || !('send' in channel)) {
    await interaction.reply({
      content: 'Invalid channel selected.',
      ephemeral: true
    });
    return;
  }

  const scheduledTime = parseTimeString(timeString);
  if (!scheduledTime) {
    await interaction.reply({
      content: 'Invalid time format. Try formats like "in 1 hour", "tomorrow 3pm", or "2024-01-01 15:30".',
      ephemeral: true
    });
    return;
  }

  if (scheduledTime <= new Date()) {
    await interaction.reply({
      content: 'Cannot schedule messages in the past.',
      ephemeral: true
    });
    return;
  }

  const scheduledMessage = await database.createScheduledMessage({
    user_id: interaction.user.id,
    guild_id: interaction.guildId!,
    channel_id: channel.id,
    message_content: message,
    scheduled_time: scheduledTime.toISOString(),
    is_sent: false,
    is_active: true
  });

  if (!scheduledMessage) {
    await interaction.reply({
      content: 'Failed to create scheduled message. Please try again.',
      ephemeral: true
    });
    return;
  }

  const embed = new EmbedBuilder()
    .setColor(0x00FF00)
    .setTitle('✅ Message Scheduled')
    .setDescription(`Your message has been scheduled successfully!`)
    .addFields(
      { name: 'Message', value: message.length > 100 ? message.substring(0, 100) + '...' : message },
      { name: 'Channel', value: `<#${channel.id}>` },
      { name: 'Scheduled Time', value: formatScheduledTime(scheduledTime) },
      { name: 'Relative Time', value: getRelativeTime(scheduledTime) },
      { name: 'Message ID', value: scheduledMessage.id }
    )
    .setTimestamp();

  await interaction.reply({ embeds: [embed], ephemeral: true });
}

async function handleScheduleList(interaction: ChatInputCommandInteraction, database: Database) {
  const scheduledMessages = await database.getUserScheduledMessages(
    interaction.user.id,
    interaction.guildId!
  );

  if (scheduledMessages.length === 0) {
    await interaction.reply({
      content: 'You have no scheduled messages in this server.',
      ephemeral: true
    });
    return;
  }

  const embed = new EmbedBuilder()
    .setColor(0x0099FF)
    .setTitle('📅 Your Scheduled Messages')
    .setDescription(`You have ${scheduledMessages.length} scheduled message(s)`)
    .setTimestamp();

  scheduledMessages.slice(0, 10).forEach((msg, index) => {
    const scheduledTime = new Date(msg.scheduled_time);
    const preview = msg.message_content.length > 50 
      ? msg.message_content.substring(0, 50) + '...' 
      : msg.message_content;

    embed.addFields({
      name: `${index + 1}. ${msg.is_sent ? '✅ Sent' : '⏰ Pending'}`,
      value: `**Message:** ${preview}\n**Channel:** <#${msg.channel_id}>\n**Time:** ${formatScheduledTime(scheduledTime)}\n**ID:** \`${msg.id}\``,
      inline: false
    });
  });

  if (scheduledMessages.length > 10) {
    embed.setFooter({ text: `Showing first 10 of ${scheduledMessages.length} messages` });
  }

  await interaction.reply({ embeds: [embed], ephemeral: true });
}

async function handleScheduleDelete(interaction: ChatInputCommandInteraction, database: Database) {
  const messageId = interaction.options.getString('id', true);

  const scheduledMessage = await database.getScheduledMessage(messageId);
  if (!scheduledMessage) {
    await interaction.reply({
      content: 'Scheduled message not found.',
      ephemeral: true
    });
    return;
  }

  if (scheduledMessage.user_id !== interaction.user.id) {
    await interaction.reply({
      content: 'You can only delete your own scheduled messages.',
      ephemeral: true
    });
    return;
  }

  const success = await database.deleteScheduledMessage(messageId);
  if (!success) {
    await interaction.reply({
      content: 'Failed to delete scheduled message. Please try again.',
      ephemeral: true
    });
    return;
  }

  await interaction.reply({
    content: '✅ Scheduled message deleted successfully.',
    ephemeral: true
  });
}

async function handleRecurringCreate(interaction: ChatInputCommandInteraction, database: Database) {
  const message = interaction.options.getString('message', true);
  const cronExpression = interaction.options.getString('cron', true);
  const channel = interaction.options.getChannel('channel') || interaction.channel;

  if (!channel || !('send' in channel)) {
    await interaction.reply({
      content: 'Invalid channel selected.',
      ephemeral: true
    });
    return;
  }

  // Basic cron validation
  const cronParts = cronExpression.trim().split(/\s+/);
  if (cronParts.length !== 5) {
    await interaction.reply({
      content: 'Invalid cron expression. Must have 5 parts: `minute hour day month weekday`\nExample: `0 9 * * 1` (every Monday at 9 AM)',
      ephemeral: true
    });
    return;
  }

  const recurringSchedule = await database.createRecurringSchedule({
    user_id: interaction.user.id,
    guild_id: interaction.guildId!,
    channel_id: channel.id,
    message_content: message,
    cron_expression: cronExpression,
    is_active: true
  });

  if (!recurringSchedule) {
    await interaction.reply({
      content: 'Failed to create recurring schedule. Please try again.',
      ephemeral: true
    });
    return;
  }

  const embed = new EmbedBuilder()
    .setColor(0x00FF00)
    .setTitle('🔄 Recurring Schedule Created')
    .setDescription(`Your recurring message has been scheduled successfully!`)
    .addFields(
      { name: 'Message', value: message.length > 100 ? message.substring(0, 100) + '...' : message },
      { name: 'Channel', value: `<#${channel.id}>` },
      { name: 'Cron Expression', value: `\`${cronExpression}\`` },
      { name: 'Schedule ID', value: recurringSchedule.id }
    )
    .setTimestamp();

  await interaction.reply({ embeds: [embed], ephemeral: true });
}
