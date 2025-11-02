import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { NoteStatus, NoteType } from '../constants';

export class UpdateNoteDto {
  @ApiPropertyOptional({
    description: 'Title of the note',
    example: 'Updated Meeting Notes',
    maxLength: 120,
    type: String,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title?: string;

  @ApiPropertyOptional({
    description: 'Content/body of the note',
    example: 'Updated discussion points from the team meeting',
    maxLength: 1000,
    type: String,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  content?: string;

  @ApiPropertyOptional({
    description: 'Type of note',
    enum: NoteType,
    example: NoteType.TODO,
  })
  @IsOptional()
  @IsEnum(NoteType)
  type?: NoteType;

  @ApiPropertyOptional({
    description: 'Status of the note',
    enum: NoteStatus,
    example: NoteStatus.IN_PROGRESS,
  })
  @IsOptional()
  @IsEnum(NoteStatus)
  status?: NoteStatus;
}
