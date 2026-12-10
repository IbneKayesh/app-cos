import 'dotenv/config';

export const env = {
  port: Number(process.env.PORT || 4000),
  databaseUrl:
    process.env.DATABASE_URL || 'postgres://sgdpg:sgdpass@localhost:5432/testdb',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  systemUserId:
    process.env.SYSTEM_USER_ID || '00000000-0000-0000-0000-000000000000',
  defaultSocietyId:
    process.env.DEFAULT_SOCIETY_ID || '11111111-1111-1111-1111-111111111111',
};
