-- Create registrations table (many-to-many relationship)
CREATE TABLE IF NOT EXISTS registrations (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    event_id INTEGER NOT NULL,
    registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    UNIQUE(user_id, event_id)
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_registrations_user_id ON registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_registrations_event_id ON registrations(event_id);
CREATE INDEX IF NOT EXISTS idx_registrations_user_event ON registrations(user_id, event_id);

-- Create view for event statistics
CREATE OR REPLACE VIEW event_stats AS
SELECT 
    e.id AS event_id,
    e.title,
    e.date,
    e.location,
    e.capacity,
    COUNT(r.id) AS registered_count,
    e.capacity - COUNT(r.id) AS available_spots,
    ROUND((COUNT(r.id)::NUMERIC / e.capacity) * 100, 2) AS fill_percentage
FROM events e
LEFT JOIN registrations r ON e.id = r.event_id
GROUP BY e.id, e.title, e.date, e.location, e.capacity;
