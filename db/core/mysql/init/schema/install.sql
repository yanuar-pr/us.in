-- create database
SOURCE database.sql;

-- select database
USE us_in_core;

-- tables
SOURCE tables/users.sql;
SOURCE tables/user_credentials.sql;
SOURCE tables/refresh_sessions.sql;

-- constraints
SOURCE constraints/fk_user_credentials_user.sql;
SOURCE constraints/fk_refresh_sessions_user.sql;
