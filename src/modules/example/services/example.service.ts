import crypto from 'node:crypto';
import { BindingKey, BindingScope, injectable } from '@loopback/core';
import { NotFoundError } from '../../../common';
import type { CreateExampleInput, UpdateExampleInput } from '../dto/example.dto';
import { Example } from '../entities/example.entity';

export const ExampleBindings = {
  SERVICE: BindingKey.create<ExampleService>('services.ExampleService'),
} as const;

@injectable({ scope: BindingScope.SINGLETON })
export class ExampleService {
  private readonly store = new Map<string, Example>();

  constructor() {
    const now = new Date().toISOString();
    const seedId = crypto.randomUUID();
    this.store.set(
      seedId,
      new Example({
        id: seedId,
        name: 'Sample Example',
        description: 'Default seeded example item in memory',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      }),
    );
  }

  async findAll(): Promise<Example[]> {
    return Array.from(this.store.values());
  }

  async findById(id: string): Promise<Example> {
    const item = this.store.get(id);
    if (!item) {
      throw new NotFoundError(`Example with id "${id}" not found`);
    }
    return item;
  }

  async create(input: CreateExampleInput): Promise<Example> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const created = new Example({
      id,
      name: input.name,
      description: input.description,
      isActive: input.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    });
    this.store.set(id, created);
    return created;
  }

  async updateById(id: string, input: UpdateExampleInput): Promise<Example> {
    const existing = await this.findById(id);
    const updated = new Example({
      ...existing,
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      updatedAt: new Date().toISOString(),
    });
    this.store.set(id, updated);
    return updated;
  }

  async deleteById(id: string): Promise<{ id: string; deleted: boolean }> {
    await this.findById(id);
    this.store.delete(id);
    return { id, deleted: true };
  }
}
