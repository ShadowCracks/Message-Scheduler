# Discord Bot Setup Guide

## Prerequisites

1. **Node.js 18+** - Download from [nodejs.org](https://nodejs.org/)
2. **Discord Application** - Created on [Discord Developer Portal](https://discord.com/developers/applications)
3. **Supabase Project** - Created on [supabase.com](https://supabase.com/)

## Step 1: Create Discord Application

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name
3. Go to the "Bot" section
4. Click "Add Bot"
5. Copy the bot token (you'll need this for `.env`)
6. Under "Privileged Gateway Intents", enable:
   - Message Content Intent (if you want the bot to read message content)

## Step 2: Set Up Supabase Database

1. Create a new project on [supabase.com](https://supabase.com/)
2. Go to the SQL Editor in your Supabase dashboard
3. Copy and paste the contents of `database/schema.sql` into the SQL editor
4. Run the SQL script to create the tables
5. Go to Settings > API and copy:
   - Project URL
   - Anon/Public key

## Step 3: Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Fill in your environment variables in `.env`:
   ```env
   DISCORD_TOKEN=your_discord_bot_token_here
   SUPABASE_URL=your_supabase_project_url_here
   SUPABASE_ANON_KEY=your_supabase_anon_key_here
   NODE_ENV=production
   ```

## Step 4: Install Dependencies

```bash
npm install
```

## Step 5: Build and Run

```bash
# Build the project
npm run build

# Start the bot
npm start

# Or for development with auto-reload
npm run dev
```

## Step 6: Invite Bot to Your Server

1. Go back to Discord Developer Portal
2. Go to OAuth2 > URL Generator
3. Select scopes:
   - `bot`
   - `applications.commands`
4. Select bot permissions:
   - Send Messages
   - Use Slash Commands
   - Read Message History
   - Embed Links
5. Copy the generated URL and open it in your browser
6. Select your server and authorize the bot

## Step 7: Test the Bot

Once the bot is running and invited to your server:

1. Type `/help` to see all available commands
2. Try `/schedule create` to create your first scheduled message
3. Use `/schedule list` to view your scheduled messages

## Troubleshooting

### Bot doesn't respond to commands
- Make sure the bot has proper permissions in your server
- Check that the bot is online (should show as online in your server member list)
- Verify your bot token is correct in the `.env` file

### Database connection issues
- Double-check your Supabase URL and key in the `.env` file
- Make sure you ran the database schema SQL script
- Check Supabase project status

### Build errors
- Make sure you have Node.js 18+ installed
- Try deleting `node_modules` and running `npm install` again
- Check for any TypeScript errors in your terminal

## Commands Overview

### One-time Scheduled Messages
- `/schedule create` - Schedule a message
- `/schedule list` - View scheduled messages
- `/schedule delete` - Delete a scheduled message

### Recurring Messages
- `/schedule recurring` - Create recurring schedule
- `/recurring list` - View recurring schedules
- `/recurring delete` - Delete recurring schedule
- `/recurring toggle` - Enable/disable recurring schedule

### Utility
- `/help` - Show help information
