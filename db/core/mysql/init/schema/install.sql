-- create database
SOURCE database.sql;

-- select database
USE us_in_core;

-- tables
SOURCE tables/users.sql;
SOURCE tables/user_credentials.sql;

-- constraints
SOURCE constraints/fk_user_credentials_user.sql;
