-- VIGILA core schema. PostgreSQL 15+.
-- Apply through your chosen managed Postgres provider after configuring
-- tenant authentication and row-level authorization in the application.

create extension if not exists pgcrypto;

create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists organization_members (
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id text not null,
  role text not null check (role in ('owner','admin','analyst','viewer')),
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table if not exists domains (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  hostname text not null,
  status text not null default 'pending_verification'
    check (status in ('pending_verification','verified','suspended')),
  verification_method text,
  verification_token_hash text,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  unique (organization_id, hostname),
  unique (hostname)
);

create table if not exists scan_jobs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  domain_id uuid not null references domains(id) on delete cascade,
  requested_by text not null,
  profile text not null default 'passive'
    check (profile in ('passive','baseline','active')),
  status text not null default 'queued'
    check (status in ('queued','running','awaiting_approval','completed','failed','cancelled')),
  workflow_run_id text,
  scanner_version text,
  started_at timestamptz,
  completed_at timestamptz,
  error_code text,
  error_message_redacted text,
  created_at timestamptz not null default now()
);

create index if not exists scan_jobs_org_created_idx
  on scan_jobs (organization_id, created_at desc);

create table if not exists scan_findings (
  id uuid primary key default gen_random_uuid(),
  scan_job_id uuid not null references scan_jobs(id) on delete cascade,
  fingerprint text not null,
  source text not null,
  category text not null,
  title text not null,
  severity text not null check (severity in ('critical','high','medium','low','info')),
  confidence text not null check (confidence in ('confirmed','high','medium','low','unverified')),
  affected_url text,
  evidence_redacted jsonb not null default '{}'::jsonb,
  impact text,
  remediation text,
  retest_criteria text,
  gdpr_articles text[] not null default '{}',
  status text not null default 'open'
    check (status in ('open','accepted_risk','in_progress','fixed','retest_failed','false_positive')),
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  unique (scan_job_id, fingerprint)
);

create index if not exists scan_findings_job_severity_idx
  on scan_findings (scan_job_id, severity);

create table if not exists gdpr_assessments (
  id uuid primary key default gen_random_uuid(),
  scan_job_id uuid not null unique references scan_jobs(id) on delete cascade,
  methodology_version text not null,
  observed_signals jsonb not null default '{}'::jsonb,
  missing_evidence jsonb not null default '[]'::jsonb,
  legal_review_required boolean not null default true,
  summary text,
  created_at timestamptz not null default now()
);

create table if not exists approvals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  domain_id uuid not null references domains(id) on delete cascade,
  scan_job_id uuid references scan_jobs(id) on delete cascade,
  action text not null check (action in ('active_scan','production_change','data_export')),
  scope jsonb not null,
  approved_by text,
  approved_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists audit_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  actor_id text,
  event_type text not null,
  resource_type text not null,
  resource_id uuid,
  metadata_redacted jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_events_org_created_idx
  on audit_events (organization_id, created_at desc);
