-- =========================================
-- Seed Data
-- Environment: development / local testing
-- =========================================

USE us_in_core;


-- Demo Users

INSERT INTO users (username, display_name)
VALUES
  ('tom', 'Tom'),
  ('jerry', 'Jerry')
ON DUPLICATE KEY UPDATE
  display_name = VALUES(display_name);

INSERT INTO user_credentials (user_id, password_hash, password_algo)
SELECT
  u.id,
  c.password_hash,
  c.password_algo
FROM (
  SELECT 'tom' AS username,
         '$2b$10$06R7T9xYBe5YBxUW9a.oSOjCDe5g/EvT8aw7yZr6TZfRA.yg0vJja' AS password_hash,
         'bcrypt' AS password_algo
  UNION ALL
  SELECT 'jerry',
         '$argon2id$v=19$m=65536,t=3,p=4$oOn/F/3OQZnwTJCiiGC1sQ$j6MhcAzeMZ8hUZG0yO5RX+I+ck3sUvQialTU5J7kSq0',
         'argon2id'
) c
JOIN users u ON u.username = c.username
ON DUPLICATE KEY UPDATE
  password_hash = VALUES(password_hash),
  password_algo = VALUES(password_algo);
