import { model, property } from '@loopback/repository';
import { z } from 'zod';

export const createExampleSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name must be at most 100 chars'),
  description: z.string().trim().max(500, 'Description must be at most 500 chars').optional(),
  isActive: z.boolean().optional().default(true),
});

export const updateExampleSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Name cannot be empty')
      .max(100, 'Name must be at most 100 chars')
      .optional(),
    description: z.string().trim().max(500, 'Description must be at most 500 chars').optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

@model()
export class CreateExampleDto {
  @property({
    type: 'string',
    required: true,
    description: 'Example display name',
    jsonSchema: {
      minLength: 1,
      maxLength: 100,
    },
  })
  name!: string;

  @property({
    type: 'string',
    required: false,
    description: 'Optional description for the example item',
    jsonSchema: {
      maxLength: 500,
    },
  })
  description?: string;

  @property({
    type: 'boolean',
    required: false,
    default: true,
    description: 'Whether the example item is active',
  })
  isActive?: boolean;
}

@model()
export class UpdateExampleDto {
  @property({
    type: 'string',
    required: false,
    description: 'Updated display name',
    jsonSchema: {
      minLength: 1,
      maxLength: 100,
    },
  })
  name?: string;

  @property({
    type: 'string',
    required: false,
    description: 'Updated description',
    jsonSchema: {
      maxLength: 500,
    },
  })
  description?: string;

  @property({
    type: 'boolean',
    required: false,
    description: 'Updated active flag',
  })
  isActive?: boolean;
}

export type CreateExampleInput = z.infer<typeof createExampleSchema>;
export type UpdateExampleInput = z.infer<typeof updateExampleSchema>;
