import { plainToInstance } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Min,
  validateSync,
} from 'class-validator';

class EnvironmentVariables {
  @IsOptional()
  @IsInt()
  @Min(0)
  PORT: number = 3000;

  @IsString()
  POSTGRES_HOST!: string;

  @IsOptional()
  @IsInt()
  POSTGRES_PORT: number = 5432;

  @IsString()
  POSTGRES_USER!: string;

  @IsOptional()
  @IsString()
  POSTGRES_PASSWORD?: string;

  @IsString()
  POSTGRES_DB!: string;
}

export const validateEnv = (config: Record<string, unknown>) => {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
    whitelist: true,
    forbidUnknownValues: true,
  });

  if (errors.length > 0) {
    throw new Error(
      errors
        .map((error) => JSON.stringify(error.constraints ?? {}, null, 2))
        .join('\n') || 'Environment validation error',
    );
  }

  return validatedConfig;
};
