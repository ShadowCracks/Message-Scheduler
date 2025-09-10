# Discord Message Scheduler Bot

A Discord bot that allows users to schedule messages with Supabase database integration.

## Features

- **Schedule Messages**: Schedule messages to be sent at specific times
- **Recurring Schedules**: Set up recurring message schedules (daily, weekly, monthly)
- **Message Management**: Create, edit, delete, and list scheduled messages
- **Channel Support**: Schedule messages for any channel the bot has access to
- **User Permissions**: Role-based access control for scheduling features

## Commands

- `/schedule create` - Create a new scheduled message
- `/schedule list` - List all your scheduled messages
- `/schedule edit` - Edit an existing scheduled message
- `/schedule delete` - Delete a scheduled message
- `/schedule recurring` - Create a recurring message schedule

## Setup

1. **Prerequisites**
   - Node.js 18+ installed
   - Discord Application created on Discord Developer Portal
   - Supabase project created

2. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   Fill in your environment variables:
   - `DISCORD_TOKEN`: Your Discord bot token
   - `SUPABASE_URL`: Your Supabase project URL
   - `SUPABASE_ANON_KEY`: Your Supabase anon key

3. **Database Setup**
   - Run the SQL scripts in `database/schema.sql` in your Supabase SQL editor

4. **Installation**
   ```bash
   npm install
   npm run build
   npm start
   ```

5. **Development**
   ```bash
   npm run dev
   ```

## Database Schema

The bot uses the following Supabase tables:
- `scheduled_messages`: Stores scheduled message data
- `recurring_schedules`: Stores recurring schedule patterns

## Bot Permissions

The bot requires the following Discord permissions:
- Send Messages
- Use Slash Commands
- Read Message History
- Embed Links

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License
