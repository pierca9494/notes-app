import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { NoteStatus, NoteType } from '../constants';

@Entity({ name: 'notes' })
export class NoteEntity {
  @ApiProperty({
    description: 'Unique identifier of the note',
    example: '123e4567-e89b-12d3-a456-426614174000',
    type: String,
    format: 'uuid',
  })
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ApiProperty({
    description: 'Title of the note',
    example: 'Meeting Notes',
    maxLength: 120,
    type: String,
  })
  @Column({ length: 120 })
  title!: string;

  @ApiProperty({
    description: 'Content/body of the note',
    example: 'Discussion points from the team meeting: 1. Project timeline 2. Resource allocation',
    maxLength: 1000,
    type: String,
  })
  @Column({ type: 'varchar', length: 1000 })
  content!: string;

  @ApiProperty({
    description: 'Type of note',
    enum: NoteType,
    example: NoteType.SIMPLE,
    enumName: 'NoteType',
  })
  @Column({ type: 'enum', enum: NoteType, default: NoteType.SIMPLE })
  type!: NoteType;

  @ApiProperty({
    description: 'Status of the note',
    enum: NoteStatus,
    example: NoteStatus.ACTIVE,
    enumName: 'NoteStatus',
  })
  @Column({ type: 'enum', enum: NoteStatus, default: NoteStatus.ACTIVE })
  status!: NoteStatus;

  @ApiProperty({
    description: 'Date and time when the note was created',
    example: '2024-01-15T10:30:00.000Z',
    type: String,
    format: 'date-time',
  })
  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @ApiProperty({
    description: 'Date and time when the note was last updated',
    example: '2024-01-15T14:45:00.000Z',
    type: String,
    format: 'date-time',
  })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
