import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { ScheduledMessage, RecurringSchedule, ScheduledMessageInsert, RecurringScheduleInsert } from '../types';

export class Database {
  private supabase: SupabaseClient;

  constructor(supabaseUrl: string, supabaseKey: string) {
    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  // Scheduled Messages Methods
  async createScheduledMessage(data: ScheduledMessageInsert): Promise<ScheduledMessage | null> {
    const { data: result, error } = await this.supabase
      .from('scheduled_messages')
      .insert(data)
      .select()
      .single();

    if (error) {
      console.error('Error creating scheduled message:', error);
      return null;
    }

    return result;
  }

  async getScheduledMessage(id: string): Promise<ScheduledMessage | null> {
    const { data, error } = await this.supabase
      .from('scheduled_messages')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching scheduled message:', error);
      return null;
    }

    return data;
  }

  async getUserScheduledMessages(userId: string, guildId?: string): Promise<ScheduledMessage[]> {
    let query = this.supabase
      .from('scheduled_messages')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .order('scheduled_time', { ascending: true });

    if (guildId) {
      query = query.eq('guild_id', guildId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching user scheduled messages:', error);
      return [];
    }

    return data || [];
  }

  async getPendingScheduledMessages(): Promise<ScheduledMessage[]> {
    const { data, error } = await this.supabase
      .from('scheduled_messages')
      .select('*')
      .eq('is_sent', false)
      .eq('is_active', true)
      .lte('scheduled_time', new Date().toISOString())
      .order('scheduled_time', { ascending: true });

    if (error) {
      console.error('Error fetching pending scheduled messages:', error);
      return [];
    }

    return data || [];
  }

  async updateScheduledMessage(id: string, updates: Partial<ScheduledMessage>): Promise<boolean> {
    const { error } = await this.supabase
      .from('scheduled_messages')
      .update(updates)
      .eq('id', id);

    if (error) {
      console.error('Error updating scheduled message:', error);
      return false;
    }

    return true;
  }

  async deleteScheduledMessage(id: string): Promise<boolean> {
    const { error } = await this.supabase
      .from('scheduled_messages')
      .update({ is_active: false })
      .eq('id', id);

    if (error) {
      console.error('Error deleting scheduled message:', error);
      return false;
    }

    return true;
  }

  async markMessageAsSent(id: string): Promise<boolean> {
    const { error } = await this.supabase
      .from('scheduled_messages')
      .update({ is_sent: true })
      .eq('id', id);

    if (error) {
      console.error('Error marking message as sent:', error);
      return false;
    }

    return true;
  }

  // Recurring Schedules Methods
  async createRecurringSchedule(data: RecurringScheduleInsert): Promise<RecurringSchedule | null> {
    const { data: result, error } = await this.supabase
      .from('recurring_schedules')
      .insert(data)
      .select()
      .single();

    if (error) {
      console.error('Error creating recurring schedule:', error);
      return null;
    }

    return result;
  }

  async getRecurringSchedule(id: string): Promise<RecurringSchedule | null> {
    const { data, error } = await this.supabase
      .from('recurring_schedules')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching recurring schedule:', error);
      return null;
    }

    return data;
  }

  async getUserRecurringSchedules(userId: string, guildId?: string): Promise<RecurringSchedule[]> {
    let query = this.supabase
      .from('recurring_schedules')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (guildId) {
      query = query.eq('guild_id', guildId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching user recurring schedules:', error);
      return [];
    }

    return data || [];
  }

  async getActiveRecurringSchedules(): Promise<RecurringSchedule[]> {
    const { data, error } = await this.supabase
      .from('recurring_schedules')
      .select('*')
      .eq('is_active', true)
      .order('next_send_at', { ascending: true });

    if (error) {
      console.error('Error fetching active recurring schedules:', error);
      return [];
    }

    return data || [];
  }

  async updateRecurringSchedule(id: string, updates: Partial<RecurringSchedule>): Promise<boolean> {
    const { error } = await this.supabase
      .from('recurring_schedules')
      .update(updates)
      .eq('id', id);

    if (error) {
      console.error('Error updating recurring schedule:', error);
      return false;
    }

    return true;
  }

  async deleteRecurringSchedule(id: string): Promise<boolean> {
    const { error } = await this.supabase
      .from('recurring_schedules')
      .update({ is_active: false })
      .eq('id', id);

    if (error) {
      console.error('Error deleting recurring schedule:', error);
      return false;
    }

    return true;
  }

  async updateRecurringScheduleSentTime(id: string, lastSentAt: Date, nextSendAt?: Date): Promise<boolean> {
    const updates: any = { last_sent_at: lastSentAt.toISOString() };
    if (nextSendAt) {
      updates.next_send_at = nextSendAt.toISOString();
    }

    const { error } = await this.supabase
      .from('recurring_schedules')
      .update(updates)
      .eq('id', id);

    if (error) {
      console.error('Error updating recurring schedule sent time:', error);
      return false;
    }

    return true;
  }
}
