-- Create documents table in Supabase
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  order_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index for user_id queries
CREATE INDEX IF NOT EXISTS documents_user_id_idx ON documents(user_id);
CREATE INDEX IF NOT EXISTS documents_created_at_idx ON documents(created_at DESC);

-- Insert sample data (replace user_id with actual user if needed)
INSERT INTO documents (title, order_id, user_id) VALUES
  ('Q1 2025 Financial Report', 'ORD-20250123', '67a1b2c3d4e5f67890123457'),
  ('Customer Service Agreement', 'ORD-20250124', '67a1b2c3d4e5f67890123457'),
  ('Product Catalog 2025', 'ORD-20250125', '67a1b2c3d4e5f67890123457'),
  ('Annual Compliance Report', 'ORD-20250126', '67a1b2c3d4e5f67890123457')
ON CONFLICT DO NOTHING;
