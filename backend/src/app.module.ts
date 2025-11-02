import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import configuration, { AppConfig } from './config/configuration';
import { validateEnv } from './config/env.validation';
import { AppController } from './app.controller';
import { PinoLoggerModule } from './integrations/pino/pino.module';
import { NotesModule } from './notes/notes.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['.env.local', '.env'],
      load: [configuration],
      validate: validateEnv,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<AppConfig>) => {
        const database =
          configService.getOrThrow<AppConfig['database']>('database');

        return {
          type: 'postgres',
          host: database.host,
          port: database.port,
          username: database.username,
          password: database.password,
          database: database.name,
          synchronize: false,
          autoLoadEntities: true,
        };
      },
    }),
    PinoLoggerModule,
    NotesModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
