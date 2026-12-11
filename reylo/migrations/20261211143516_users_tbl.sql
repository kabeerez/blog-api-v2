create table users (
  id integer generated always as identity not null,
  full_name character varying(100) not null,
  email character varying(100) not null,
  bio character varying(200) not null,
  created_at timestamp with time zone default current_timestamp not null,
  constraint users_pkey primary key (id),
  constraint users_bio_key unique (bio),
  constraint users_email_key unique (email)
);
