const configuration = () => ({
  app: {
    port: parseInt(process.env.PORT ?? '3000', 10),
  },
  database: {
    host: process.env.POSTGRES_HOST,
    port: parseInt(process.env.POSTGRES_PORT ?? '5432', 10),
    username: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    name: process.env.POSTGRES_DB,
  },
  logging: {
    level: process.env.LOG_LEVEL ?? 'debug',
    pretty:
      (process.env.LOG_PRETTY ?? 'auto') === 'true' ||
      ((process.env.LOG_PRETTY ?? 'auto') === 'auto' &&
        (process.env.NODE_ENV ?? 'development') !== 'production'),
  },
});

export type AppConfig = ReturnType<typeof configuration>;

export default configuration;
