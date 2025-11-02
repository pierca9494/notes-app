import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiParam,
  ApiResponse,
  ApiBody,
} from '@nestjs/swagger';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { NoteEntity } from './entities/note.entity';
import { NotesService } from './notes.service';
import { NoteStatus } from './constants';
import { ErrorResponseDto } from '../common/dto/error-response.dto';

type NotesView = 'active' | 'completed' | 'archived';

@ApiTags('notes')
@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all notes',
    description: 'Retrieve a list of notes with optional filtering by status, view, or search query',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: NoteStatus,
    description: 'Filter notes by status',
    example: NoteStatus.ACTIVE,
  })
  @ApiQuery({
    name: 'view',
    required: false,
    enum: ['active', 'completed', 'archived'],
    description: 'Filter notes by view type',
    example: 'active',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search notes by title or content',
    example: 'meeting',
  })
  @ApiResponse({
    status: 200,
    description: 'List of notes retrieved successfully',
    type: [NoteEntity],
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid query parameters',
    type: ErrorResponseDto,
  })
  getNotes(
    @Query('status', new ParseEnumPipe(NoteStatus, { optional: true }))
    status?: NoteStatus,
    @Query('view') view?: string,
    @Query('search') search?: string,
  ): Promise<NoteEntity[]> {
    const normalizedView = this.normalizeView(view);
    return this.notesService.findAll({ status, view: normalizedView, search });
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new note',
    description: 'Create a new note with title, content, and optional type and status',
  })
  @ApiBody({
    type: CreateNoteDto,
    description: 'Note creation data',
  })
  @ApiResponse({
    status: 201,
    description: 'Note created successfully',
    type: NoteEntity,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request data or validation failed',
    type: ErrorResponseDto,
  })
  createNote(@Body() createNoteDto: CreateNoteDto): Promise<NoteEntity> {
    return this.notesService.create(createNoteDto);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update a note',
    description: 'Update an existing note by ID. All fields are optional.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'Unique identifier of the note',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({
    type: UpdateNoteDto,
    description: 'Note update data',
  })
  @ApiResponse({
    status: 200,
    description: 'Note updated successfully',
    type: NoteEntity,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request data or validation failed',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Note not found',
    type: ErrorResponseDto,
  })
  updateNote(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updateNoteDto: UpdateNoteDto,
  ): Promise<NoteEntity> {
    return this.notesService.update(id, updateNoteDto);
  }

  @Patch(':id/archive')
  @ApiOperation({
    summary: 'Archive a note',
    description: 'Archive a note by setting its status to archived',
  })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'Unique identifier of the note',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Note archived successfully',
    type: NoteEntity,
  })
  @ApiResponse({
    status: 404,
    description: 'Note not found',
    type: ErrorResponseDto,
  })
  archiveNote(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<NoteEntity> {
    return this.notesService.archive(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a note',
    description: 'Permanently delete a note by ID',
  })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'Unique identifier of the note',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 204,
    description: 'Note deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Note not found',
    type: ErrorResponseDto,
  })
  deleteNote(@Param('id', new ParseUUIDPipe()) id: string): Promise<void> {
    return this.notesService.remove(id);
  }
  private normalizeView(view?: string): NotesView | undefined {
    if (!view) {
      return undefined;
    }

    const allowed: NotesView[] = ['active', 'completed', 'archived'];
    return allowed.includes(view as NotesView) ? (view as NotesView) : undefined;
  }
}
