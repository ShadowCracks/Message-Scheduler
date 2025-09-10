-- Enable the uuid extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create scheduled_messages table
CREATE TABLE IF NOT EXISTS scheduled_messages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id VARCHAR(20) NOT NULL,
    guild_id VARCHAR(20) NOT NULL,
    channel_id VARCHAR(20) NOT NULL,
    message_content TEXT NOT NULL,
    scheduled_time TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_sent BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    embed_data JSONB,
    attachment_urls TEXT[]
);

-- Create recurring_schedules table
CREATE TABLE IF NOT EXISTS recurring_schedules (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id VARCHAR(20) NOT NULL,
    guild_id VARCHAR(20) NOT NULL,
    channel_id VARCHAR(20) NOT NULL,
    message_content TEXT NOT NULL,
    cron_expression VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT TRUE,
    last_sent_at TIMESTAMP WITH TIME ZONE,
    next_send_at TIMESTAMP WITH TIME ZONE,
    embed_data JSONB,
    attachment_urls TEXT[]
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_scheduled_messages_user_id ON scheduled_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_scheduled_messages_guild_id ON scheduled_messages(guild_id);
CREATE INDEX IF NOT EXISTS idx_scheduled_messages_scheduled_time ON scheduled_messages(scheduled_time);
CREATE INDEX IF NOT EXISTS idx_scheduled_messages_is_sent ON scheduled_messages(is_sent);
CREATE INDEX IF NOT EXISTS idx_scheduled_messages_is_active ON scheduled_messages(is_active);

CREATE INDEX IF NOT EXISTS idx_recurring_schedules_user_id ON recurring_schedules(user_id);
CREATE INDEX IF NOT EXISTS idx_recurring_schedules_guild_id ON recurring_schedules(guild_id);
CREATE INDEX IF NOT EXISTS idx_recurring_schedules_is_active ON recurring_schedules(is_active);
CREATE INDEX IF NOT EXISTS idx_recurring_schedules_next_send_at ON recurring_schedules(next_send_at);

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update the updated_at column
CREATE TRIGGER update_scheduled_messages_updated_at 
    BEFORE UPDATE ON scheduled_messages 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_recurring_schedules_updated_at 
    BEFORE UPDATE ON recurring_schedules 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add RLS (Row Level Security) policies
ALTER TABLE scheduled_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE recurring_schedules ENABLE ROW LEVEL SECURITY;

-- Create policies (you may want to adjust these based on your security requirements)
CREATE POLICY "Users can view their own scheduled messages" ON scheduled_messages
    FOR SELECT USING (true);

CREATE POLICY "Users can insert their own scheduled messages" ON scheduled_messages
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update their own scheduled messages" ON scheduled_messages
    FOR UPDATE USING (true);

CREATE POLICY "Users can delete their own scheduled messages" ON scheduled_messages
    FOR DELETE USING (true);

CREATE POLICY "Users can view their own recurring schedules" ON recurring_schedules
    FOR SELECT USING (true);

CREATE POLICY "Users can insert their own recurring schedules" ON recurring_schedules
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update their own recurring schedules" ON recurring_schedules
    FOR UPDATE USING (true);

CREATE POLICY "Users can delete their own recurring schedules" ON recurring_schedules
    FOR DELETE USING (true);
