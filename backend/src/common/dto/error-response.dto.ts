import { ApiProperty } from '@nestjs/swagger';

export class ErrorResponseDto {
  @ApiProperty({
    description: 'HTTP status code',
    example: 400,
    type: Number,
  })
  statusCode!: number;

  @ApiProperty({
    description: 'Timestamp when the error occurred',
    example: '2024-01-15T10:30:00.000Z',
    type: String,
    format: 'date-time',
  })
  timestamp!: string;

  @ApiProperty({
    description: 'API path where the error occurred',
    example: '/api/notes',
    type: String,
  })
  path!: string;

  @ApiProperty({
    description: 'Error message(s)',
    example: ['title must be a string', 'content must not be empty'],
    type: [String],
  })
  message!: string[];

  @ApiProperty({
    description: 'Error type/category (optional)',
    example: 'Bad Request',
    type: String,
    required: false,
  })
  error?: string;
}

