/*
# Create cyber incident intake table

1. New Tables
- `cyber_reports` stores public incident submissions created from the Cyber Report workspace.
- `id` is the immutable database identifier.
- `case_number` is the human-readable tracking number shown to the reporter.
- `country`, `region`, `category`, and `channel` describe the reported event.
- `indicator`, `description`, `loss_reported`, and `contact` store the submitted evidence and optional follow-up information.
- `status` stores the initial workflow status and defaults to `received`.
- `created_at` records when the report was received.

2. Security
- Row Level Security is enabled.
- Anonymous and signed-in visitors may create submissions because the public report form does not require an account.
- Read, update, and delete policies are intentionally deny-by-default; operational review will be added behind authenticated administration in a later change.
- Grants expose only INSERT to the public client roles.

3. Important Notes
- No authentication or personal profile data is added by this migration.
- The public form must never collect passwords, payment card numbers, or one-time SMS codes.
- The table is designed to preserve the report intake flow without exposing submitted reports to other visitors.
*/

CREATE TABLE IF NOT EXISTS public.cyber_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_number text NOT NULL UNIQUE,
  country text NOT NULL,
  region text NOT NULL,
  category text NOT NULL,
  channel text NOT NULL,
  indicator text,
  description text NOT NULL,
  loss_reported boolean NOT NULL DEFAULT false,
  contact text,
  status text NOT NULL DEFAULT 'received',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.cyber_reports ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON public.cyber_reports TO anon, authenticated;

DROP POLICY IF EXISTS "Public can submit cyber reports" ON public.cyber_reports;
CREATE POLICY "Public can submit cyber reports"
ON public.cyber_reports FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(trim(country)) > 0
  AND length(trim(region)) > 0
  AND length(trim(category)) > 0
  AND length(trim(channel)) > 0
  AND length(trim(description)) > 0
  AND length(description) <= 5000
  AND coalesce(length(contact), 0) <= 160
  AND coalesce(length(indicator), 0) <= 240
  AND status = 'received'
);

DROP POLICY IF EXISTS "Cyber reports are not publicly readable" ON public.cyber_reports;
CREATE POLICY "Cyber reports are not publicly readable"
ON public.cyber_reports FOR SELECT
TO anon, authenticated
USING (false);

DROP POLICY IF EXISTS "Cyber reports cannot be publicly updated" ON public.cyber_reports;
CREATE POLICY "Cyber reports cannot be publicly updated"
ON public.cyber_reports FOR UPDATE
TO anon, authenticated
USING (false)
WITH CHECK (false);

DROP POLICY IF EXISTS "Cyber reports cannot be publicly deleted" ON public.cyber_reports;
CREATE POLICY "Cyber reports cannot be publicly deleted"
ON public.cyber_reports FOR DELETE
TO anon, authenticated
USING (false);

CREATE INDEX IF NOT EXISTS cyber_reports_created_at_idx ON public.cyber_reports (created_at DESC);
CREATE INDEX IF NOT EXISTS cyber_reports_country_idx ON public.cyber_reports (country);
CREATE INDEX IF NOT EXISTS cyber_reports_category_idx ON public.cyber_reports (category);
