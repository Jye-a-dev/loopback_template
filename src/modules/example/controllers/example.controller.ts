import { inject } from '@loopback/core';
import {
  api,
  del,
  get,
  getModelSchemaRef,
  param,
  patch,
  post,
  requestBody,
  Response,
  RestBindings,
} from '@loopback/rest';
import { ApiResponse, apiResponseSchema, successResponse, validateWithZod } from '../../../common';
import { env } from '../../../config/env';
import {
  CreateExampleDto,
  createExampleSchema,
  UpdateExampleDto,
  updateExampleSchema,
} from '../dto/example.dto';
import { Example } from '../entities/example.entity';
import { ExampleBindings, ExampleService } from '../services/example.service';

@api({ basePath: env.API_PREFIX })
export class ExampleController {
  constructor(
    @inject(ExampleBindings.SERVICE)
    private readonly exampleService: ExampleService,
    @inject(RestBindings.Http.RESPONSE)
    private readonly httpResponse: Response,
  ) {}

  @get('/examples', {
    tags: ['Examples'],
    summary: 'List all examples',
    responses: {
      200: apiResponseSchema(
        {
          type: 'array',
          items: getModelSchemaRef(Example),
        },
        'Examples retrieved successfully',
      ),
    },
  })
  async findAll(): Promise<ApiResponse<Example[]>> {
    const items = await this.exampleService.findAll();
    return successResponse(items, 'Examples retrieved successfully');
  }

  @get('/examples/{id}', {
    tags: ['Examples'],
    summary: 'Get an example by ID',
    responses: {
      200: apiResponseSchema(getModelSchemaRef(Example), 'Example retrieved successfully'),
    },
  })
  async findById(
    @param.path.string('id', { description: 'Example unique identifier' }) id: string,
  ): Promise<ApiResponse<Example>> {
    const item = await this.exampleService.findById(id);
    return successResponse(item, 'Example retrieved successfully');
  }

  @post('/examples', {
    tags: ['Examples'],
    summary: 'Create a new example',
    responses: {
      201: apiResponseSchema(getModelSchemaRef(Example), 'Example created successfully'),
    },
  })
  async create(
    @requestBody({
      required: true,
      content: {
        'application/json': {
          schema: getModelSchemaRef(CreateExampleDto, { title: 'CreateExampleDto' }),
        },
      },
    })
    body: CreateExampleDto,
  ): Promise<ApiResponse<Example>> {
    const validated = validateWithZod(createExampleSchema, body);
    const created = await this.exampleService.create(validated);
    this.httpResponse.status(201);
    return successResponse(created, 'Example created successfully');
  }

  @patch('/examples/{id}', {
    tags: ['Examples'],
    summary: 'Update an example by ID',
    responses: {
      200: apiResponseSchema(getModelSchemaRef(Example), 'Example updated successfully'),
    },
  })
  async updateById(
    @param.path.string('id', { description: 'Example unique identifier' }) id: string,
    @requestBody({
      required: true,
      content: {
        'application/json': {
          schema: getModelSchemaRef(UpdateExampleDto, {
            title: 'UpdateExampleDto',
            partial: true,
          }),
        },
      },
    })
    body: UpdateExampleDto,
  ): Promise<ApiResponse<Example>> {
    const validated = validateWithZod(updateExampleSchema, body);
    const updated = await this.exampleService.updateById(id, validated);
    return successResponse(updated, 'Example updated successfully');
  }

  @del('/examples/{id}', {
    tags: ['Examples'],
    summary: 'Delete an example by ID',
    responses: {
      200: apiResponseSchema(
        {
          type: 'object',
          required: ['id', 'deleted'],
          properties: {
            id: { type: 'string' },
            deleted: { type: 'boolean', example: true },
          },
        },
        'Example deleted successfully',
      ),
    },
  })
  async deleteById(
    @param.path.string('id', { description: 'Example unique identifier' }) id: string,
  ): Promise<ApiResponse<{ id: string; deleted: boolean }>> {
    const result = await this.exampleService.deleteById(id);
    return successResponse(result, 'Example deleted successfully');
  }
}
