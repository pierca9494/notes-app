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
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { NoteEntity } from './entities/note.entity';
import { NotesService } from './notes.service';
import { NoteStatus } from './constants';

type NotesView = 'active' | 'completed' | 'archived';

@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Get()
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
  createNote(@Body() createNoteDto: CreateNoteDto): Promise<NoteEntity> {
    return this.notesService.create(createNoteDto);
  }

  @Put(':id')
  updateNote(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updateNoteDto: UpdateNoteDto,
  ): Promise<NoteEntity> {
    return this.notesService.update(id, updateNoteDto);
  }

  @Patch(':id/archive')
  archiveNote(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<NoteEntity> {
    return this.notesService.archive(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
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
