import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateNoteDto } from './dto/create-note.dto';
import { NoteEntity } from './entities/note.entity';
import { UpdateNoteDto } from './dto/update-note.dto';
import {
  DEFAULT_STATUS_BY_TYPE,
  NoteStatus,
  NoteType,
  VALID_STATUSES_BY_TYPE,
} from './constants';

type NotesView = 'active' | 'completed' | 'archived';

interface FindAllOptions {
  status?: NoteStatus;
  search?: string;
  view?: NotesView;
}

const STATUSES_BY_VIEW: Record<NotesView, readonly NoteStatus[]> = {
  active: [NoteStatus.ACTIVE, NoteStatus.IDLE, NoteStatus.IN_PROGRESS],
  completed: [NoteStatus.COMPLETED],
  archived: [NoteStatus.ARCHIVED],
};

/**
 * NotesService handles business logic for note operations.
 *
 * Note: I'm intentionally not using a separate repository pattern (e.g., NotesRepository)
 * to abstract CRUD operations from the service layer, even though this is a good practice
 * in larger applications. This decision is based on:
 * - TypeORM's Repository already provides sufficient abstraction for data access
 * - Adding a custom repository layer would introduce unnecessary indirection for this
 *   use case without significant benefits
 *
 * For larger applications or when CRUD operations become more complex or reusable,
 * extracting to a custom repository would be the recommended approach.
 */
@Injectable()
export class NotesService {
  constructor(
    @InjectRepository(NoteEntity)
    private readonly notesRepository: Repository<NoteEntity>,
  ) {}

  async findAll(options: FindAllOptions = {}): Promise<NoteEntity[]> {
    const { status, search, view } = options;
    const queryBuilder = this.notesRepository
      .createQueryBuilder('note')
      .orderBy('note.createdAt', 'DESC');

    if (status) {
      queryBuilder.andWhere('note.status = :status', { status });
    } else if (view) {
      const statuses = STATUSES_BY_VIEW[view];
      queryBuilder.andWhere('note.status IN (:...statuses)', { statuses });
    }

    const trimmedSearch = search?.trim();
    if (trimmedSearch) {
      const term = `%${trimmedSearch.toLowerCase()}%`;
      queryBuilder.andWhere(
        '(LOWER(note.title) LIKE :term OR LOWER(note.content) LIKE :term)',
        { term },
      );
    }

    return queryBuilder.getMany();
  }

  async create(createNoteDto: CreateNoteDto): Promise<NoteEntity> {
    const { type: requestedType, status: requestedStatus, ...rest } =
      createNoteDto;
    const type = requestedType ?? NoteType.SIMPLE;
    const status = requestedStatus ?? DEFAULT_STATUS_BY_TYPE[type];

    this.ensureStatusMatchesType(type, status);

    const note = this.notesRepository.create({
      ...rest,
      type,
      status,
    });
    const saved = await this.notesRepository.save(note);
    return saved;
  }

  async update(id: string, updateNoteDto: UpdateNoteDto): Promise<NoteEntity> {
    const existing = await this.notesRepository.findOne({ where: { id } });

    if (!existing) {
      throw new NotFoundException(`Note with id ${id} not found`);
    }

    const { type, status } = this.resolveTypeAndStatus(existing, updateNoteDto);

    const next = this.notesRepository.merge(existing, updateNoteDto, {
      type,
      status,
    });

    return this.notesRepository.save(next);
  }

  async archive(id: string): Promise<NoteEntity> {
    return this.update(id, { status: NoteStatus.ARCHIVED });
  }

  async remove(id: string): Promise<void> {
    const note = await this.notesRepository.findOne({ where: { id } });

    if (!note) {
      throw new NotFoundException(`Note with id ${id} not found`);
    }

    if (note.status !== NoteStatus.ARCHIVED) {
      throw new ConflictException(
        'Only archived notes can be permanently deleted.',
      );
    }

    await this.notesRepository.remove(note);
  }

  private resolveTypeAndStatus(
    current: NoteEntity,
    update: UpdateNoteDto,
  ): { type: NoteType; status: NoteStatus } {
    const type = update.type ?? current.type;

    let status: NoteStatus;

    if (update.status) {
      status = update.status;
    } else if (update.type && update.type !== current.type) {
      status = DEFAULT_STATUS_BY_TYPE[type];
    } else {
      status = current.status;
    }

    this.ensureStatusMatchesType(type, status);

    return { type, status };
  }

  private ensureStatusMatchesType(type: NoteType, status: NoteStatus) {
    if (!VALID_STATUSES_BY_TYPE[type].includes(status)) {
      throw new BadRequestException(
        `Status ${status} is not valid for note type ${type}.`,
      );
    }
  }
}
