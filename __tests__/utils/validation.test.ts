import {
  validateTaskInput,
  validateListInput,
  validateTaskUpdate,
  validateListUpdate,
  formatValidationErrors,
  CreateTaskSchema,
  UpdateTaskSchema,
  CreateListSchema,
  UpdateListSchema,
} from '../../lib/validation';

describe('Validation Utils', () => {
  describe('validateTaskInput', () => {
    test('validates valid task input', () => {
      const validTask = {
        name: 'Test Task',
        description: 'Test description',
        status: 'pending',
        priority: 'medium',
        is_completed: false,
        list_id: 1,
      };

      const result = validateTaskInput(validTask);
      expect(result.success).toBe(true);
    });

    test('rejects task without name', () => {
      const invalidTask = {
        description: 'Test description',
        list_id: 1,
      };

      const result = validateTaskInput(invalidTask);
      expect(result.success).toBe(false);
    });

    test('rejects task with invalid priority', () => {
      const invalidTask = {
        name: 'Test Task',
        priority: 'invalid_priority',
        list_id: 1,
      };

      const result = validateTaskInput(invalidTask);
      expect(result.success).toBe(false);
    });

    test('rejects task with invalid list_id', () => {
      const invalidTask = {
        name: 'Test Task',
        list_id: -1,
      };

      const result = validateTaskInput(invalidTask);
      expect(result.success).toBe(false);
    });

    test('validates task with valid due_date', () => {
      const validTask = {
        name: 'Test Task',
        due_date: '2024-12-31T23:59:59.000Z',
        list_id: 1,
      };

      const result = validateTaskInput(validTask);
      expect(result.success).toBe(true);
    });

    test('rejects task with invalid due_date format', () => {
      const invalidTask = {
        name: 'Test Task',
        due_date: 'invalid-date',
        list_id: 1,
      };

      const result = validateTaskInput(invalidTask);
      expect(result.success).toBe(false);
    });
  });

  describe('validateListInput', () => {
    test('validates valid list input', () => {
      const validList = {
        name: 'Test List',
      };

      const result = validateListInput(validList);
      expect(result.success).toBe(true);
    });

    test('rejects list without name', () => {
      const invalidList = {};

      const result = validateListInput(invalidList);
      expect(result.success).toBe(false);
    });

    test('rejects list with empty name', () => {
      const invalidList = {
        name: '',
      };

      const result = validateListInput(invalidList);
      expect(result.success).toBe(false);
    });

    test('rejects list with name too long', () => {
      const invalidList = {
        name: 'a'.repeat(256), // Exceeds 255 character limit
      };

      const result = validateListInput(invalidList);
      expect(result.success).toBe(false);
    });
  });

  describe('validateTaskUpdate', () => {
    test('validates partial task update', () => {
      const validUpdate = {
        id: 1,
        name: 'Updated Task',
      };

      const result = validateTaskUpdate(validUpdate);
      expect(result.success).toBe(true);
    });

    test('requires valid id', () => {
      const invalidUpdate = {
        id: -1,
        name: 'Updated Task',
      };

      const result = validateTaskUpdate(invalidUpdate);
      expect(result.success).toBe(false);
    });
  });

  describe('validateListUpdate', () => {
    test('validates list update', () => {
      const validUpdate = {
        id: 1,
        name: 'Updated List',
      };

      const result = validateListUpdate(validUpdate);
      expect(result.success).toBe(true);
    });

    test('requires valid id and name', () => {
      const invalidUpdate = {
        id: 1,
        name: '',
      };

      const result = validateListUpdate(invalidUpdate);
      expect(result.success).toBe(false);
    });
  });

  describe('formatValidationErrors', () => {
    test('formats validation errors correctly', () => {
      const taskInput = {
        name: '', // Invalid: empty name
        list_id: -1, // Invalid: negative id
      };

      const result = CreateTaskSchema.safeParse(taskInput);
      expect(result.success).toBe(false);

      // For now, just test that the function doesn't crash
      if (!result.success) {
        expect(() => formatValidationErrors(result.error)).not.toThrow();
      }
    });
  });

  describe('Schema Defaults', () => {
    test('applies default values for task schema', () => {
      const taskWithDefaults = CreateTaskSchema.parse({
        name: 'Test Task',
        list_id: 1,
      });

      expect(taskWithDefaults.status).toBe('pending');
      expect(taskWithDefaults.priority).toBe('medium');
      expect(taskWithDefaults.is_completed).toBe(false);
    });

    test('preserves provided values over defaults', () => {
      const taskWithCustomValues = CreateTaskSchema.parse({
        name: 'Test Task',
        status: 'in_progress',
        priority: 'high',
        is_completed: true,
        list_id: 1,
      });

      expect(taskWithCustomValues.status).toBe('in_progress');
      expect(taskWithCustomValues.priority).toBe('high');
      expect(taskWithCustomValues.is_completed).toBe(true);
    });
  });
});
