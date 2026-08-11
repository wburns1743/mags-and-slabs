INSERT INTO "User" ("id", "name", "email", "password", "role", "createdAt", "updatedAt")
VALUES ('admin_' || replace(gen_random_uuid()::text, '-', ''), 'Will', 'willb1743@gmail.com', '$2b$12$YBuW2w7oggZlFpwS9cyhVOcMw0aRYPTf2ghkUa.4mgkiyBrVcKbtK', 'ADMIN', NOW(), NOW())
ON CONFLICT ("email") DO UPDATE SET
  "password" = EXCLUDED."password",
  "role" = 'ADMIN',
  "updatedAt" = NOW();