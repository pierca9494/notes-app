import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NoteStatus, NoteType } from '../constants';

export class CreateNoteDto {
  @ApiProperty({
    description: 'Title of the note',
    example: 'Meeting Notes',
    maxLength: 120,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title!: string;

  @ApiProperty({
    description: 'Content/body of the note',
    example: 'Discussion points from the team meeting: 1. Project timeline 2. Resource allocation',
    maxLength: 1000,
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  content!: string;

  @ApiPropertyOptional({
    description: 'Type of note',
    enum: NoteType,
    example: NoteType.SIMPLE,
    default: NoteType.SIMPLE,
  })
  @IsOptional()
  @IsEnum(NoteType)
  type?: NoteType;

  @ApiPropertyOptional({
    description: 'Status of the note',
    enum: NoteStatus,
    example: NoteStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(NoteStatus)
  status?: NoteStatus;
}
