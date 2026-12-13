-- DEMO ONLY: local credentials for docker compose. Never use in a real environment.
-- username: admin / password: admin123
INSERT INTO users (username, password_hash, role)
VALUES ('admin', '$2b$10$9P6ytt/1vaBQvbpFndPWQuI75SIwhrhT.vtcSnICacgTMqDpWlAay', 'admin')
ON CONFLICT DO NOTHING;