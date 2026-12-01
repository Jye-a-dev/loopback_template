import { Entity, model, property } from '@loopback/repository';

@model({
  settings: {
    strict: true,
  },
})
export class Example extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: false,
    required: true,
  })
  id!: string;

  @property({
    type: 'string',
    required: true,
    jsonSchema: {
      minLength: 1,
      maxLength: 100,
    },
  })
  name!: string;

  @property({
    type: 'string',
    required: false,
    jsonSchema: {
      maxLength: 500,
    },
  })
  description?: string;

  @property({
    type: 'boolean',
    required: true,
    default: true,
  })
  isActive!: boolean;

  @property({
    type: 'string',
    required: true,
    jsonSchema: {
      format: 'date-time',
    },
  })
  createdAt!: string;

  @property({
    type: 'string',
    required: true,
    jsonSchema: {
      format: 'date-time',
    },
  })
  updatedAt!: string;

  constructor(data?: Partial<Example>) {
    super(data);
  }
}

export type ExampleRelations = Record<string, never>;
export type ExampleWithRelations = Example & ExampleRelations;
