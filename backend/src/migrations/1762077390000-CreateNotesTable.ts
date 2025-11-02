import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateNotesTable1762077390000 implements MigrationInterface {
  name = 'CreateNotesTable1762077390000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');
    
    await queryRunner.query(
      `CREATE TYPE "notes_type_enum" AS ENUM ('simple', 'todo');`,
    );
    
    await queryRunner.query(
      `CREATE TYPE "notes_status_enum" AS ENUM ('active', 'archived', 'idle', 'in_progress', 'completed');`,
    );

    await queryRunner.query(`
      CREATE TABLE "notes" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" character varying(120) NOT NULL,
        "content" character varying(1000) NOT NULL,
        "type" "notes_type_enum" NOT NULL DEFAULT 'simple',
        "status" "notes_status_enum" NOT NULL DEFAULT 'active',
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_11ba60788a735497a6c87974401" PRIMARY KEY ("id")
      );
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_notes_created_at" ON "notes" ("created_at" DESC);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX IF EXISTS "IDX_notes_created_at";');
    await queryRunner.query('DROP TABLE "notes";');
    await queryRunner.query(`DROP TYPE "notes_status_enum";`);
    await queryRunner.query(`DROP TYPE "notes_type_enum";`);
  }
}

