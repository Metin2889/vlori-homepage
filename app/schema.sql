-- vlori – Datenbankschema (PostgreSQL), exportiert aus Floot am 29.11.2026
-- Nur Struktur, keine Daten.

CREATE TYPE user_role AS ENUM ('user', 'admin');
CREATE TYPE account_type AS ENUM ('consultant', 'company');
CREATE TYPE contract_type AS ENUM ('freelance', 'festanstellung', 'arbeitnehmerueberlassung');
CREATE TYPE seniority_level AS ENUM ('junior', 'professional', 'senior', 'expert');
CREATE TYPE project_status AS ENUM ('offen', 'besetzt', 'pausiert');
CREATE TYPE application_status AS ENUM ('eingereicht', 'gesichtet', 'interview', 'zusage', 'absage');
CREATE TYPE post_type AS ENUM ('diskussion', 'frage', 'best_practice', 'erfahrungsbericht', 'news', 'blog', 'kooperation');
CREATE TYPE event_type AS ENUM ('webinar', 'stammtisch', 'konferenz', 'workshop');
CREATE TYPE connection_status AS ENUM ('ausstehend', 'verbunden');
CREATE TYPE report_status AS ENUM ('offen', 'erledigt', 'abgelehnt');
CREATE TYPE interview_status AS ENUM ('laufend', 'abgeschlossen', 'abgebrochen');

CREATE TABLE events (
  id serial NOT NULL,
  title text NOT NULL,
  type event_type NOT NULL,
  description text NOT NULL DEFAULT ''::text,
  starts_at timestamp with time zone NOT NULL,
  city text NOT NULL DEFAULT ''::text,
  is_online boolean NOT NULL DEFAULT false,
  organizer text NOT NULL DEFAULT ''::text,
  module text,
  capacity integer,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (id)
);

CREATE TABLE login_attempts (
  id serial NOT NULL,
  email character varying NOT NULL,
  attempted_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
  success boolean DEFAULT false,
  PRIMARY KEY (id)
);

CREATE TABLE users (
  id serial NOT NULL,
  email text NOT NULL,
  display_name text NOT NULL,
  avatar_url text,
  role user_role NOT NULL DEFAULT 'user'::user_role,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  account_type account_type NOT NULL DEFAULT 'consultant'::account_type,
  PRIMARY KEY (id),
  UNIQUE (email)
);

CREATE TABLE companies (
  id serial NOT NULL,
  owner_user_id integer NOT NULL,
  name text NOT NULL,
  kind text NOT NULL DEFAULT 'Unternehmen'::text,
  industry text NOT NULL DEFAULT ''::text,
  company_size text NOT NULL DEFAULT ''::text,
  city text NOT NULL DEFAULT ''::text,
  website text NOT NULL DEFAULT ''::text,
  description text NOT NULL DEFAULT ''::text,
  verified boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (id),
  UNIQUE (owner_user_id),
  FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE connections (
  id serial NOT NULL,
  requester_id integer NOT NULL,
  addressee_id integer NOT NULL,
  status connection_status NOT NULL DEFAULT 'ausstehend'::connection_status,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (id),
  UNIQUE (requester_id, addressee_id),
  FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (addressee_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE consultant_profiles (
  user_id integer NOT NULL,
  headline text NOT NULL DEFAULT ''::text,
  bio text NOT NULL DEFAULT ''::text,
  city text NOT NULL DEFAULT ''::text,
  region text NOT NULL DEFAULT ''::text,
  remote_percent integer NOT NULL DEFAULT 50,
  travel_willingness integer NOT NULL DEFAULT 50,
  day_rate integer,
  available_from date,
  years_experience integer NOT NULL DEFAULT 0,
  seniority seniority_level NOT NULL DEFAULT 'professional'::seniority_level,
  modules text[] NOT NULL DEFAULT '{}'::text[],
  technologies text[] NOT NULL DEFAULT '{}'::text[],
  industries text[] NOT NULL DEFAULT '{}'::text[],
  languages text[] NOT NULL DEFAULT '{}'::text[],
  certifications text[] NOT NULL DEFAULT '{}'::text[],
  contract_types text[] NOT NULL DEFAULT '{freelance}'::text[],
  project_approaches text[] NOT NULL DEFAULT '{}'::text[],
  soft_skills text[] NOT NULL DEFAULT '{}'::text[],
  s4_experience boolean NOT NULL DEFAULT false,
  leadership boolean NOT NULL DEFAULT false,
  international boolean NOT NULL DEFAULT false,
  rating double precision,
  review_count integer NOT NULL DEFAULT 0,
  placements integer NOT NULL DEFAULT 0,
  verified boolean NOT NULL DEFAULT false,
  career jsonb NOT NULL DEFAULT '[]'::jsonb,
  project_references jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  interview_score integer,
  interview_at timestamp with time zone,
  PRIMARY KEY (user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE event_registrations (
  event_id integer NOT NULL,
  user_id integer NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (event_id, user_id),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE interviews (
  id serial NOT NULL,
  user_id integer NOT NULL,
  status interview_status NOT NULL DEFAULT 'laufend'::interview_status,
  focus_modules text[] NOT NULL DEFAULT '{}'::text[],
  turns jsonb NOT NULL DEFAULT '[]'::jsonb,
  overall_score integer,
  communication_score integer,
  module_scores jsonb NOT NULL DEFAULT '[]'::jsonb,
  level text NOT NULL DEFAULT ''::text,
  summary text NOT NULL DEFAULT ''::text,
  strengths text[] NOT NULL DEFAULT '{}'::text[],
  gaps text[] NOT NULL DEFAULT '{}'::text[],
  started_at timestamp with time zone NOT NULL DEFAULT now(),
  completed_at timestamp with time zone,
  PRIMARY KEY (id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE messages (
  id serial NOT NULL,
  sender_id integer NOT NULL,
  recipient_id integer NOT NULL,
  body text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (id),
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE notifications (
  id serial NOT NULL,
  user_id integer NOT NULL,
  title text NOT NULL,
  body text NOT NULL DEFAULT ''::text,
  link text,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE posts (
  id serial NOT NULL,
  author_id integer NOT NULL,
  type post_type NOT NULL DEFAULT 'diskussion'::post_type,
  title text NOT NULL,
  body text NOT NULL,
  module text,
  tags text[] NOT NULL DEFAULT '{}'::text[],
  likes integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (id),
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE projects (
  id serial NOT NULL,
  company_id integer NOT NULL,
  title text NOT NULL,
  description text NOT NULL DEFAULT ''::text,
  tasks text[] NOT NULL DEFAULT '{}'::text[],
  modules text[] NOT NULL DEFAULT '{}'::text[],
  technologies text[] NOT NULL DEFAULT '{}'::text[],
  industry text NOT NULL DEFAULT ''::text,
  city text NOT NULL DEFAULT ''::text,
  region text NOT NULL DEFAULT ''::text,
  remote_percent integer NOT NULL DEFAULT 50,
  duration_months integer NOT NULL DEFAULT 6,
  start_date date,
  contract_type contract_type NOT NULL DEFAULT 'freelance'::contract_type,
  seniority seniority_level NOT NULL DEFAULT 'senior'::seniority_level,
  min_years integer NOT NULL DEFAULT 0,
  day_rate_min integer,
  day_rate_max integer,
  languages text[] NOT NULL DEFAULT '{Deutsch}'::text[],
  certifications text[] NOT NULL DEFAULT '{}'::text[],
  project_approach text,
  requires_s4 boolean NOT NULL DEFAULT false,
  requires_leadership boolean NOT NULL DEFAULT false,
  requires_international boolean NOT NULL DEFAULT false,
  status project_status NOT NULL DEFAULT 'offen'::project_status,
  featured boolean NOT NULL DEFAULT false,
  views integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (id),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE reports (
  id serial NOT NULL,
  reporter_id integer NOT NULL,
  target_type text NOT NULL,
  target_id integer NOT NULL,
  reason text NOT NULL,
  details text NOT NULL DEFAULT ''::text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  status report_status NOT NULL DEFAULT 'offen'::report_status,
  resolved_at timestamp with time zone,
  resolution_note text NOT NULL DEFAULT ''::text,
  PRIMARY KEY (id),
  FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE saved_projects (
  user_id integer NOT NULL,
  project_id integer NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, project_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE search_agents (
  id serial NOT NULL,
  user_id integer NOT NULL,
  name text NOT NULL,
  filters jsonb NOT NULL DEFAULT '{}'::jsonb,
  email_enabled boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  last_checked_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE sessions (
  id text NOT NULL,
  user_id integer NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  last_accessed timestamp with time zone DEFAULT now(),
  expires_at timestamp with time zone NOT NULL,
  PRIMARY KEY (id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE user_passwords (
  id serial NOT NULL,
  user_id integer NOT NULL,
  password_hash text NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  PRIMARY KEY (id),
  UNIQUE (user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE applications (
  id serial NOT NULL,
  project_id integer NOT NULL,
  user_id integer NOT NULL,
  message text NOT NULL DEFAULT ''::text,
  status application_status NOT NULL DEFAULT 'eingereicht'::application_status,
  match_score integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (id),
  UNIQUE (project_id, user_id),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE candidate_favorites (
  company_id integer NOT NULL,
  project_id integer NOT NULL,
  user_id integer NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (project_id, user_id),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE comments (
  id serial NOT NULL,
  post_id integer NOT NULL,
  author_id integer NOT NULL,
  body text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (id),
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE match_signals (
  id serial NOT NULL,
  project_id integer NOT NULL,
  user_id integer NOT NULL,
  signal text NOT NULL,
  match_score integer,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (id),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE post_likes (
  user_id integer NOT NULL,
  post_id integer NOT NULL,
  PRIMARY KEY (user_id, post_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);
