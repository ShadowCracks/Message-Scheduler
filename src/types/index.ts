export interface ScheduledMessage {
  id: string;
  user_id: string;
  guild_id: string;
  channel_id: string;
  message_content: string;
  scheduled_time: string;
  created_at: string;
  updated_at: string;
  is_sent: boolean;
  is_active: boolean;
  embed_data?: any;
  attachment_urls?: string[];
}

export interface RecurringSchedule {
  id: string;
  user_id: string;
  guild_id: string;
  channel_id: string;
  message_content: string;
  cron_expression: string;
  created_at: string;
  updated_at: string;
  is_active: boolean;
  last_sent_at?: string;
  next_send_at?: string;
  embed_data?: any;
  attachment_urls?: string[];
}

export interface ScheduleCreateOptions {
  content: string;
  scheduledTime: Date;
  embedData?: any;
  attachmentUrls?: string[];
}

export interface RecurringScheduleCreateOptions {
  content: string;
  cronExpression: string;
  embedData?: any;
  attachmentUrls?: string[];
}

export type DatabaseInsert<T> = {
  [K in keyof T]?: T[K];
};

export type ScheduledMessageInsert = DatabaseInsert<Omit<ScheduledMessage, 'id' | 'created_at' | 'updated_at'>>;
export type RecurringScheduleInsert = DatabaseInsert<Omit<RecurringSchedule, 'id' | 'created_at' | 'updated_at'>>;

export interface BotConfig {
  token: string;
  supabaseUrl: string;
  supabaseKey: string;
  environment: 'development' | 'production';
}
