import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import type { Params as PinoOptions } from 'nestjs-pino';
import pinoConfig from './pino.config';

@Module({
  imports: [
    LoggerModule.forRootAsync({
      imports: [ConfigModule.forFeature(pinoConfig)],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const pinoOptions = configService.get<PinoOptions>('pino');

        if (!pinoOptions) {
          throw new Error('Pino configuration not found');
        }

        return pinoOptions;
      },
    }),
  ],
  exports: [LoggerModule],
})
export class PinoLoggerModule {}
