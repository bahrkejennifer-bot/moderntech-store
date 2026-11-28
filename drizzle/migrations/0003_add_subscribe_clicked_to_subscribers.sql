ALTER TABLE public.subscribers
  ADD COLUMN IF NOT EXISTS subscribe_clicked boolean NOT NULL DEFAULT false;