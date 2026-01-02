INSERT INTO users (email, password_hash, first_name, last_name, role) 
VALUES ('user@ogon.com', '$2b$10$UhYffN/QryRgwHjoM9dBb.XGYNctO9/6Ma5JtIKjYZ3NwMxVMLX16', 'Demo', 'User', 'user')
ON CONFLICT (email) DO UPDATE SET password_hash = '$2b$10$UhYffN/QryRgwHjoM9dBb.XGYNctO9/6Ma5JtIKjYZ3NwMxVMLX16';
