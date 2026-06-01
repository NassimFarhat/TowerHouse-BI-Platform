export default () => ({
  port: parseInt(process.env.PORT ?? '3001', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
  cacheTtlSeconds: parseInt(process.env.CACHE_TTL_SECONDS ?? '60', 10),
  sqlServer: {
    host: process.env.SQLSERVER_HOST ?? 'LAPTOP-DFPCB8G1',
    port: parseInt(process.env.SQLSERVER_PORT ?? '1433', 10),
    database: process.env.SQLSERVER_DATABASE ?? 'TowerHouseBI_DW',
    user: process.env.SQLSERVER_USER ?? '',
    password: process.env.SQLSERVER_PASSWORD ?? '',
    trustedConnection: process.env.SQLSERVER_TRUSTED_CONNECTION === 'true',
    encrypt: process.env.SQLSERVER_ENCRYPT === 'true',
    trustServerCertificate:
      process.env.SQLSERVER_TRUST_SERVER_CERTIFICATE === 'true',
  },
});
