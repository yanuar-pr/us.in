SET @constraint_exists = (
  SELECT COUNT(*)
  FROM information_schema.TABLE_CONSTRAINTS
  WHERE CONSTRAINT_SCHEMA = DATABASE()
    AND TABLE_NAME = 'refresh_sessions'
    AND CONSTRAINT_NAME = 'fk_refresh_sessions_user'
    AND CONSTRAINT_TYPE = 'FOREIGN KEY'
);

SET @sql = IF(
  @constraint_exists = 0,
  'ALTER TABLE refresh_sessions
     ADD CONSTRAINT fk_refresh_sessions_user
     FOREIGN KEY (user_id)
     REFERENCES users (id)
     ON DELETE CASCADE
     ON UPDATE CASCADE',
  'SELECT ''Foreign key fk_refresh_sessions_user already exists'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
