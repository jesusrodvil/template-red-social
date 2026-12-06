create table users (
  id            bigint generated always as identity primary key,
  email         text not null,
  password_hash text not null,
  name          text not null,
  handle        text,
  code          char(3),
  role          text not null,
  avatar        text,
  created_at    timestamptz not null default now(),
  constraint users_handle_code_together check ((handle is null) = (code is null)),
  constraint users_handle_format check (handle ~ '^[A-Za-z0-9_-]+$'),
  constraint users_code_format check (code ~ '^[0-9]{3}$')
);

create unique index users_email_unique on users (lower(email));
create unique index users_username_unique on users (handle, code);
create unique index users_single_admin on users (role) where role = 'admin';

create table groups (
  id          bigint generated always as identity primary key,
  name        text not null,
  description text not null default '',
  image       text,
  owner_id    bigint not null references users (id),
  created_at  timestamptz not null default now()
);

create table group_members (
  group_id  bigint not null references groups (id) on delete cascade,
  user_id   bigint not null references users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create index group_members_user on group_members (user_id);

create table posts (
  id         bigint generated always as identity primary key,
  author_id  bigint references users (id) on delete set null,
  text       text not null,
  image      text,
  created_at timestamptz not null default now()
);

create index posts_created_at on posts (created_at desc);

create table post_groups (
  post_id  bigint not null references posts (id) on delete cascade,
  group_id bigint not null references groups (id) on delete cascade,
  primary key (post_id, group_id)
);

create index post_groups_group on post_groups (group_id);

create table post_likes (
  post_id    bigint not null references posts (id) on delete cascade,
  user_id    bigint not null references users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table comments (
  id         bigint generated always as identity primary key,
  post_id    bigint not null references posts (id) on delete cascade,
  author_id  bigint references users (id) on delete set null,
  text       text not null,
  created_at timestamptz not null default now()
);

create index comments_post on comments (post_id, created_at);

create table notifications (
  id              bigint generated always as identity primary key,
  recipient_id    bigint not null references users (id) on delete cascade,
  type            text not null,
  sender_type     text not null check (sender_type in ('user', 'group')),
  sender_user_id  bigint references users (id) on delete set null,
  sender_group_id bigint references groups (id) on delete set null,
  text            text not null,
  read            boolean not null default false,
  status          text check (status in ('pending', 'accepted', 'declined')),
  target_group_id bigint references groups (id) on delete set null,
  target_post_id  bigint references posts (id) on delete set null,
  created_at      timestamptz not null default now()
);

create index notifications_recipient on notifications (recipient_id, created_at desc);

create table sessions (
  token_hash text primary key,
  user_id    bigint not null references users (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index sessions_user on sessions (user_id);