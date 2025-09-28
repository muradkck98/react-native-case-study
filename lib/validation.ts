import { z } from 'zod';

// Task validation schemas
export const TaskStatusEnum = z.enum(['pending', 'in_progress', 'completed', 'cancelled']);
export const TaskPriorityEnum = z.enum(['low', 'medium', 'high', 'urgent']);

export const CreateTaskSchema = z.object({
  name: z
    .string()
    .min(1, 'Task name is required')
    .max(255, 'Task name must be less than 255 characters'),
  description: z.string().max(1000, 'Description must be less than 1000 characters').optional(),
  image: z.string().url('Invalid image URL').optional().or(z.literal('')),
  status: TaskStatusEnum.default('pending'),
  priority: TaskPriorityEnum.default('medium'),
  is_completed: z.boolean().default(false),
  due_date: z.string().datetime('Invalid date format').optional().or(z.literal('')),
  list_id: z.number().int().positive('List ID must be a positive integer'),
});

export const UpdateTaskSchema = CreateTaskSchema.partial().extend({
  id: z.number().int().positive(),
});

export const TaskIdSchema = z.object({
  id: z.number().int().positive('Invalid task ID'),
});

// List validation schemas
export const CreateListSchema = z.object({
  name: z
    .string()
    .min(1, 'List name is required')
    .max(255, 'List name must be less than 255 characters'),
});

export const UpdateListSchema = z.object({
  id: z.number().int().positive('Invalid list ID'),
  name: z
    .string()
    .min(1, 'List name is required')
    .max(255, 'List name must be less than 255 characters'),
});

export const ListIdSchema = z.object({
  id: z.number().int().positive('Invalid list ID'),
});

// Search and filter schemas
export const SearchTasksSchema = z.object({
  searchTerm: z.string().min(1, 'Search term cannot be empty'),
});

export const FilterTasksSchema = z.object({
  status: TaskStatusEnum.optional(),
  priority: TaskPriorityEnum.optional(),
  listId: z.number().int().positive().optional(),
  completed: z.boolean().optional(),
});

// Form validation types
export type CreateTaskInput = z.infer<typeof CreateTaskSchema>;
export type UpdateTaskInput = z.infer<typeof UpdateTaskSchema>;
export type CreateListInput = z.infer<typeof CreateListSchema>;
export type UpdateListInput = z.infer<typeof UpdateListSchema>;
export type SearchTasksInput = z.infer<typeof SearchTasksSchema>;
export type FilterTasksInput = z.infer<typeof FilterTasksSchema>;

// Utility validation functions
export const validateTaskInput = (data: unknown) => {
  return CreateTaskSchema.safeParse(data);
};

export const validateListInput = (data: unknown) => {
  return CreateListSchema.safeParse(data);
};

export const validateTaskUpdate = (data: unknown) => {
  return UpdateTaskSchema.safeParse(data);
};

export const validateListUpdate = (data: unknown) => {
  return UpdateListSchema.safeParse(data);
};

// Error formatting helper
export const formatValidationErrors = (errors: z.ZodError) => {
  if (!errors || !errors.errors || !Array.isArray(errors.errors)) {
    return {};
  }

  return errors.errors.reduce(
    (acc, error) => {
      const path = error.path.length > 0 ? error.path.join('.') : 'root';
      acc[path] = error.message;
      return acc;
    },
    {} as Record<string, string>
  );
};

// Constants for validation
export const TASK_STATUS_OPTIONS = [
  { label: 'Pending', value: 'pending' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
] as const;

export const TASK_PRIORITY_OPTIONS = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
  { label: 'Urgent', value: 'urgent' },
] as const;
