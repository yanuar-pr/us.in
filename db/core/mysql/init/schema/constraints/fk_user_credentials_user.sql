SET @constraint_exists = (
  SELECT COUNT(*)
  FROM information_schema.TABLE_CONSTRAINTS
  WHERE CONSTRAINT_SCHEMA = DATABASE()
    AND TABLE_NAME = 'user_credentials'
    AND CONSTRAINT_NAME = 'fk_user_credentials_user'
    AND CONSTRAINT_TYPE = 'FOREIGN KEY'
);

SET @sql = IF(
  @constraint_exists = 0,
  'ALTER TABLE user_credentials
     ADD CONSTRAINT fk_user_credentials_user
     FOREIGN KEY (user_id)
     REFERENCES users (id)
     ON DELETE RESTRICT
     ON UPDATE CASCADE',
  'SELECT ''Foreign key fk_user_credentials_user already exists'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
