# Example Usage

This document shows examples of how to use the Discord Message Scheduler bot.

## Basic Scheduled Messages

### Schedule a message for later today
```
/schedule create message:"Don't forget about the meeting!" time:"in 2 hours"
```

### Schedule a message for tomorrow
```
/schedule create message:"Good morning team! Let's make today great." time:"tomorrow 9am"
```

### Schedule a message for a specific date and time
```
/schedule create message:"Happy New Year everyone! 🎉" time:"2024-01-01 00:00"
```

### Schedule a message to a specific channel
```
/schedule create message:"Server maintenance in 1 hour" time:"in 1 hour" channel:#announcements
```

## Recurring Messages

### Daily reminder at 9 AM
```
/schedule recurring message:"Daily standup in 15 minutes!" cron:"0 9 * * *"
```

### Weekly reminder every Monday at noon
```
/schedule recurring message:"Weekly team meeting starts now!" cron:"0 12 * * 1"
```

### Hourly reminder during work hours (9 AM to 5 PM, Monday to Friday)
```
/schedule recurring message:"Remember to take breaks!" cron:"0 9-17 * * 1-5"
```

### Reminder every 30 minutes
```
/schedule recurring message:"Stay hydrated! 💧" cron:"*/30 * * * *"
```

## Time Format Examples

### Relative Time
- `in 5 minutes`
- `in 1 hour`
- `in 2 hours`
- `in 1 day`
- `in 3 days`

### Natural Language
- `tomorrow 3pm`
- `tomorrow 15:30`
- `today 5pm`

### Absolute Date/Time
- `2024-12-25 09:00` (Christmas morning)
- `2024-01-01 12:00` (New Year's Day noon)
- `2024-07-04 20:00` (July 4th evening)

## Cron Expression Examples

### Common Patterns
- `0 9 * * *` - Every day at 9:00 AM
- `0 17 * * 1-5` - Every weekday at 5:00 PM
- `0 12 * * 0` - Every Sunday at noon
- `*/15 * * * *` - Every 15 minutes
- `0 */2 * * *` - Every 2 hours
- `0 0 1 * *` - First day of every month at midnight

### Specific Use Cases
- `0 8 * * 1` - Monday morning standup reminder
- `0 12 * * 5` - Friday lunch reminder
- `0 18 * * 1-5` - End of workday reminder
- `0 0 * * 0` - Weekly server statistics
- `0 9 1 * *` - Monthly team meeting

## Management Commands

### List your scheduled messages
```
/schedule list
```

### Delete a specific scheduled message
```
/schedule delete id:"550e8400-e29b-41d4-a716-446655440000"
```

### List your recurring schedules
```
/recurring list
```

### Disable a recurring schedule temporarily
```
/recurring toggle id:"550e8400-e29b-41d4-a716-446655440000"
```

### Delete a recurring schedule permanently
```
/recurring delete id:"550e8400-e29b-41d4-a716-446655440000"
```

## Best Practices

### Message Content
- Keep messages concise and clear
- Use emojis to make messages more engaging
- Include relevant mentions when necessary
- Consider your audience and tone

### Scheduling
- Test with short intervals first (e.g., "in 1 minute")
- Use appropriate timezones for your server
- Be mindful of different time zones for international servers
- Don't spam channels with too frequent messages

### Channel Selection
- Choose appropriate channels for your messages
- Ensure the bot has permission to send messages in the target channel
- Consider using dedicated channels for automated messages

### Recurring Messages
- Use descriptive content that makes sense without context
- Set reasonable frequencies to avoid spamming
- Regularly review and clean up unused recurring schedules
- Test cron expressions with online cron validators

## Troubleshooting Common Issues

### "Invalid time format" error
- Use one of the supported time formats
- Check spelling and syntax
- Try relative time format like "in 30 minutes"

### "Cannot schedule messages in the past" error
- Make sure your time is in the future
- Check your timezone settings
- Use relative time to avoid timezone confusion

### "Invalid cron expression" error
- Cron expressions must have exactly 5 parts
- Use online cron validators to test your expression
- Common mistake: using 6 parts (including seconds) instead of 5

### Bot doesn't send scheduled messages
- Ensure bot has permission to send messages in the target channel
- Check that the bot is online and running
- Verify database connection is working
- Check server logs for error messages
