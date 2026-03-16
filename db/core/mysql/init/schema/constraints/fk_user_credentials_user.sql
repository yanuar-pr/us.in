ALTER TABLE user_credentials
ADD CONSTRAINT fk_user_credentials_user
  FOREIGN KEY (user_id)
  REFERENCES users (id)
  ON DELETE RESTRICT
  ON UPDATE CASCADE;
