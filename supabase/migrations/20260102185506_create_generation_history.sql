/*
  # Create Generation History Table

  1. New Tables
    - `generation_history`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `prompt` (text, the user's prompt)
      - `image_url` (text, nullable, URL of generated image if successful)
      - `status` (text, 'success' or 'failed')
      - `error_message` (text, nullable, error reason if failed)
      - `created_at` (timestamptz, when the generation was attempted)

  2. Security
    - Enable RLS on `generation_history` table
    - Add policy for authenticated users to read their own history
    - Add policy for authenticated users to insert their own history
*/

CREATE TABLE IF NOT EXISTS generation_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  prompt text NOT NULL,
  image_url text,
  status text NOT NULL CHECK (status IN ('success', 'failed')),
  error_message text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_generation_history_user_id ON generation_history(user_id);
CREATE INDEX IF NOT EXISTS idx_generation_history_created_at ON generation_history(created_at DESC);

ALTER TABLE generation_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own generation history"
  ON generation_history
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own generation history"
  ON generation_history
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);