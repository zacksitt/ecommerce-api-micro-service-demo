import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class CreateDiscountTable1700000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Enable UUID extension if not already enabled
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
    
    await queryRunner.createTable(
      new Table({
        name: 'discounts',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'code',
            type: 'varchar',
            length: '255',
            isUnique: true,
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'percentage',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: true,
          },
          {
            name: 'fixedAmount',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: true,
          },
          {
            name: 'isActive',
            type: 'boolean',
            default: true,
          },
          {
            name: 'validFrom',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'validUntil',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'usageLimit',
            type: 'int',
            default: 0,
          },
          {
            name: 'usedCount',
            type: 'int',
            default: 0,
          },
          {
            name: 'minimumPurchaseAmount',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: true,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create index on code for faster lookups
    await queryRunner.createIndex(
      'discounts',
      new TableIndex({
        name: 'IDX_discounts_code',
        columnNames: ['code'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex('discounts', 'IDX_discounts_code');
    await queryRunner.dropTable('discounts');
  }
}

