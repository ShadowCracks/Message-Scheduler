import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction } from 'discord.js';

export const helpCommand = {
  data: (() => {
    const builder = new SlashCommandBuilder()
      .setName('help')
      .setDescription('Show help information about the Message Scheduler bot');
    
    // Add name property for the commands collection
    (builder as any).name = 'help';
    return builder;
  })(),

  async execute(interaction: ChatInputCommandInteraction) {
    const embed = new EmbedBuilder()
      .setColor(0x0099FF)
      .setTitle('📅 Message Scheduler Bot - Help')
      .setDescription('Schedule messages to be sent automatically at specific times or on recurring schedules.')
      .addFields(
        {
          name: '⏰ One-time Scheduled Messages',
          value: `\`/schedule create\` - Schedule a message to be sent once
\`/schedule list\` - View your scheduled messages
\`/schedule delete\` - Delete a scheduled message`,
          inline: false
        },
        {
          name: '🔄 Recurring Messages',
          value: `\`/schedule recurring\` - Create a recurring message schedule
\`/recurring list\` - View your recurring schedules
\`/recurring delete\` - Delete a recurring schedule
\`/recurring toggle\` - Enable/disable a recurring schedule`,
          inline: false
        },
        {
          name: '📝 Time Formats',
          value: `• **Relative:** "in 30 minutes", "in 2 hours", "in 1 day"
• **Natural:** "tomorrow 3pm", "today 5:30pm"
• **Absolute:** "2024-12-25 09:00", "2024-01-01 12:00"`,
          inline: false
        },
        {
          name: '⚙️ Cron Expressions',
          value: `• **Every day at 9 AM:** \`0 9 * * *\`
• **Every Monday at noon:** \`0 12 * * 1\`
• **Every hour:** \`0 * * * *\`
• **Every 30 minutes:** \`*/30 * * * *\``,
          inline: false
        },
        {
          name: '🔧 Features',
          value: `• Schedule messages for any channel you have access to
• Edit and delete scheduled messages
• View all your scheduled and recurring messages
• Automatic timezone handling
• Message preview in confirmations`,
          inline: false
        }
      )
      .setFooter({ 
        text: 'Message Scheduler Bot | Use /help for this information anytime'
      })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
