export function parseTimeString(timeString: string): Date | null {
  // Parse various time formats like "2024-01-01 15:30", "tomorrow 3pm", "in 2 hours"
  const now = new Date();
  
  // Handle "in X minutes/hours/days" format
  const inPattern = /^in\s+(\d+)\s+(minute|minutes|hour|hours|day|days)$/i;
  const inMatch = timeString.toLowerCase().match(inPattern);
  
  if (inMatch) {
    const amount = parseInt(inMatch[1]);
    const unit = inMatch[2].toLowerCase();
    const result = new Date(now);
    
    if (unit.startsWith('minute')) {
      result.setMinutes(result.getMinutes() + amount);
    } else if (unit.startsWith('hour')) {
      result.setHours(result.getHours() + amount);
    } else if (unit.startsWith('day')) {
      result.setDate(result.getDate() + amount);
    }
    
    return result;
  }
  
  // Handle "tomorrow" and "today"
  if (timeString.toLowerCase().includes('tomorrow')) {
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Extract time if provided (e.g., "tomorrow 3pm")
    const timeMatch = timeString.match(/(\d{1,2}):?(\d{2})?\s*(am|pm)?/i);
    if (timeMatch) {
      let hours = parseInt(timeMatch[1]);
      const minutes = timeMatch[2] ? parseInt(timeMatch[2]) : 0;
      const ampm = timeMatch[3];
      
      if (ampm && ampm.toLowerCase() === 'pm' && hours !== 12) {
        hours += 12;
      } else if (ampm && ampm.toLowerCase() === 'am' && hours === 12) {
        hours = 0;
      }
      
      tomorrow.setHours(hours, minutes, 0, 0);
    } else {
      tomorrow.setHours(12, 0, 0, 0); // Default to noon
    }
    
    return tomorrow;
  }
  
  // Try parsing as ISO string or regular date format
  try {
    const parsed = new Date(timeString);
    if (!isNaN(parsed.getTime())) {
      return parsed;
    }
  } catch (error) {
    // Ignore parsing errors
  }
  
  return null;
}

export function formatScheduledTime(date: Date): string {
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short'
  });
}

export function getRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffMs < 0) {
    return 'Past due';
  } else if (diffMins < 60) {
    return `in ${diffMins} minute${diffMins !== 1 ? 's' : ''}`;
  } else if (diffHours < 24) {
    return `in ${diffHours} hour${diffHours !== 1 ? 's' : ''}`;
  } else {
    return `in ${diffDays} day${diffDays !== 1 ? 's' : ''}`;
  }
}

export function validateCronExpression(expression: string): boolean {
  // Basic cron validation (5 or 6 parts)
  const parts = expression.trim().split(/\s+/);
  return parts.length === 5 || parts.length === 6;
}

export function describeCronExpression(expression: string): string {
  // Simple cron description
  const parts = expression.trim().split(/\s+/);
  
  if (parts.length !== 5 && parts.length !== 6) {
    return 'Invalid cron expression';
  }
  
  // Common patterns
  if (expression === '0 0 * * *') return 'Daily at midnight';
  if (expression === '0 12 * * *') return 'Daily at noon';
  if (expression === '0 0 * * 1') return 'Every Monday at midnight';
  if (expression === '0 0 1 * *') return 'Monthly on the 1st at midnight';
  
  return `Custom schedule: ${expression}`;
}
