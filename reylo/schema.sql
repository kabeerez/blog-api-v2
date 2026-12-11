create table users (
    id integer generated always as identity primary key,
    full_name varchar(100) not null,
    email varchar(100) not null unique,
    bio varchar(200) not null unique,
    created_at timestamptz default CURRENT_TIMESTAMP not null
);


create table article (
    id integer generated always as identity primary key
);
