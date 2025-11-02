import { registerAs } from '@nestjs/config';
import type { Params as PinoOptions } from 'nestjs-pino';

export default registerAs<PinoOptions>('pino', () => {
  const env = (process.env.NODE_ENV ?? process.env.ENVIRONMENT ?? 'development')
    .toLowerCase()
    .trim();

  const logPrettyEnv = (process.env.LOG_PRETTY ?? 'auto').toLowerCase();
  const shouldPrettyPrint =
    logPrettyEnv === 'true' || (logPrettyEnv === 'auto' && env !== 'production');

  const transport = shouldPrettyPrint
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          levelFirst: true,
          singleLine: false,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
          customColors: 'info:cyan,warn:yellow,error:red,fatal:red',
        },
      }
    : undefined;

  return {
    pinoHttp: {
      level: process.env.LOG_LEVEL ?? 'debug',
      autoLogging: true,
      customProps: () => ({
        context: 'HTTP',
      }),
      transport,
    },
  };
});

