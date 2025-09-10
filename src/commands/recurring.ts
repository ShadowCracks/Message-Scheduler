import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, PermissionFlagsBits } from 'discord.js';
import { Database } from '../database';
import { formatScheduledTime, getRelativeTime, describeCronExpression } from '../utils/time';

export const scheduleManageCommand = {
  data: (() => {
    const builder = new SlashCommandBuilder()
      .setName('recurring')
      .setDescription('Manage recurring message schedules')
      .addSubcommand((subcommand: any) =>
        subcommand
          .setName('list')
          .setDescription('List your recurring message schedules')
      )
      .addSubcommand((subcommand: any) =>
        subcommand
          .setName('delete')
          .setDescription('Delete a recurring message schedule')
          .addStringOption((option: any) =>
            option
              .setName('id')
              .setDescription('The ID of the recurring schedule to delete')
              .setRequired(true)
          )
      )
      .addSubcommand((subcommand: any) =>
        subcommand
          .setName('toggle')
          .setDescription('Enable or disable a recurring schedule')
          .addStringOption((option: any) =>
            option
              .setName('id')
              .setDescription('The ID of the recurring schedule to toggle')
              .setRequired(true)
          )
      )
      .setDefaultMemberPermissions(PermissionFlagsBits.SendMessages);
    
    // Add name property for the commands collection
    (builder as any).name = 'recurring';
    return builder;
  })(),

  async execute(interaction: ChatInputCommandInteraction, database: Database) {
    const subcommand = interaction.options.getSubcommand();

    switch (subcommand) {
      case 'list':
        await handleRecurringList(interaction, database);
        break;
      case 'delete':
        await handleRecurringDelete(interaction, database);
        break;
      case 'toggle':
        await handleRecurringToggle(interaction, database);
        break;
      default:
        await interaction.reply({
          content: 'Unknown subcommand.',
          ephemeral: true
        });
    }
  }
};

async function handleRecurringList(interaction: ChatInputCommandInteraction, database: Database) {
  const recurringSchedules = await database.getUserRecurringSchedules(
    interaction.user.id,
    interaction.guildId!
  );

  if (recurringSchedules.length === 0) {
    await interaction.reply({
      content: 'You have no recurring message schedules in this server.',
      ephemeral: true
    });
    return;
  }

  const embed = new EmbedBuilder()
    .setColor(0x0099FF)
    .setTitle('🔄 Your Recurring Schedules')
    .setDescription(`You have ${recurringSchedules.length} recurring schedule(s)`)
    .setTimestamp();

  recurringSchedules.slice(0, 10).forEach((schedule, index) => {
    const preview = schedule.message_content.length > 50 
      ? schedule.message_content.substring(0, 50) + '...' 
      : schedule.message_content;

    const status = schedule.is_active ? '🟢 Active' : '🔴 Inactive';
    const lastSent = schedule.last_sent_at 
      ? new Date(schedule.last_sent_at).toLocaleDateString()
      : 'Never';

    embed.addFields({
      name: `${index + 1}. ${status}`,
      value: `**Message:** ${preview}\n**Channel:** <#${schedule.channel_id}>\n**Schedule:** ${describeCronExpression(schedule.cron_expression)}\n**Last Sent:** ${lastSent}\n**ID:** \`${schedule.id}\``,
      inline: false
    });
  });

  if (recurringSchedules.length > 10) {
    embed.setFooter({ text: `Showing first 10 of ${recurringSchedules.length} schedules` });
  }

  await interaction.reply({ embeds: [embed], ephemeral: true });
}

async function handleRecurringDelete(interaction: ChatInputCommandInteraction, database: Database) {
  const scheduleId = interaction.options.getString('id', true);

  const recurringSchedule = await database.getRecurringSchedule(scheduleId);
  if (!recurringSchedule) {
    await interaction.reply({
      content: 'Recurring schedule not found.',
      ephemeral: true
    });
    return;
  }

  if (recurringSchedule.user_id !== interaction.user.id) {
    await interaction.reply({
      content: 'You can only delete your own recurring schedules.',
      ephemeral: true
    });
    return;
  }

  const success = await database.deleteRecurringSchedule(scheduleId);
  if (!success) {
    await interaction.reply({
      content: 'Failed to delete recurring schedule. Please try again.',
      ephemeral: true
    });
    return;
  }

  await interaction.reply({
    content: '✅ Recurring schedule deleted successfully.',
    ephemeral: true
  });
}

async function handleRecurringToggle(interaction: ChatInputCommandInteraction, database: Database) {
  const scheduleId = interaction.options.getString('id', true);

  const recurringSchedule = await database.getRecurringSchedule(scheduleId);
  if (!recurringSchedule) {
    await interaction.reply({
      content: 'Recurring schedule not found.',
      ephemeral: true
    });
    return;
  }

  if (recurringSchedule.user_id !== interaction.user.id) {
    await interaction.reply({
      content: 'You can only modify your own recurring schedules.',
      ephemeral: true
    });
    return;
  }

  const newStatus = !recurringSchedule.is_active;
  const success = await database.updateRecurringSchedule(scheduleId, {
    is_active: newStatus
  });

  if (!success) {
    await interaction.reply({
      content: 'Failed to update recurring schedule. Please try again.',
      ephemeral: true
    });
    return;
  }

  const statusText = newStatus ? 'enabled' : 'disabled';
  await interaction.reply({
    content: `✅ Recurring schedule ${statusText} successfully.`,
    ephemeral: true
  });
}
