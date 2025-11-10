import { Book } from '../Book';
import type { BookData } from '@/types';

describe('Book', () => {
  describe('constructor', () => {
    it('should create a book with all properties', () => {
      const book = new Book(
        '1',
        'Test Book',
        'Test Author',
        300,
        150,
        'reading',
        'Fiction',
        'Great book!'
      );

      expect(book.id).toBe('1');
      expect(book.title).toBe('Test Book');
      expect(book.author).toBe('Test Author');
      expect(book.pages).toBe(300);
      expect(book.currentPage).toBe(150);
      expect(book.status).toBe('reading');
      expect(book.genre).toBe('Fiction');
      expect(book.notes).toBe('Great book!');
      expect(book.dateAdded).toBeDefined();
    });

    it('should create a book with default values', () => {
      const book = new Book('1', 'Test Book', 'Test Author');

      expect(book.pages).toBeNull();
      expect(book.currentPage).toBe(0);
      expect(book.status).toBe('not-started');
      expect(book.genre).toBe('');
      expect(book.notes).toBe('');
    });
  });

  describe('getProgress', () => {
    it('should calculate progress correctly', () => {
      const book = new Book('1', 'Test', 'Author', 100, 50);
      expect(book.getProgress()).toBe(50);
    });

    it('should return 0 when pages is null', () => {
      const book = new Book('1', 'Test', 'Author', null, 50);
      expect(book.getProgress()).toBe(0);
    });

    it('should cap progress at 100%', () => {
      const book = new Book('1', 'Test', 'Author', 100, 150);
      expect(book.getProgress()).toBe(100);
    });
  });

  describe('updateProgress', () => {
    it('should update status to reading when page > 0', () => {
      const book = new Book('1', 'Test', 'Author', 100, 0, 'not-started');
      book.updateProgress(50);

      expect(book.currentPage).toBe(50);
      expect(book.status).toBe('reading');
    });

    it('should update status to completed when finished', () => {
      const book = new Book('1', 'Test', 'Author', 100, 50, 'reading');
      book.updateProgress(100);

      expect(book.currentPage).toBe(100);
      expect(book.status).toBe('completed');
    });

    it('should not exceed total pages', () => {
      const book = new Book('1', 'Test', 'Author', 100, 50);
      book.updateProgress(150);

      expect(book.currentPage).toBe(100);
    });
  });

  describe('toJSON', () => {
    it('should serialize to BookData', () => {
      const book = new Book('1', 'Test', 'Author', 100, 50, 'reading');
      const json = book.toJSON();

      expect(json).toMatchObject({
        id: '1',
        title: 'Test',
        author: 'Author',
        pages: 100,
        currentPage: 50,
        status: 'reading',
      });
    });
  });

  describe('fromJSON', () => {
    it('should create Book from BookData', () => {
      const data: BookData = {
        id: '1',
        title: 'Test',
        author: 'Author',
        pages: 100,
        currentPage: 50,
        status: 'reading',
        genre: 'Fiction',
        notes: 'Notes',
        dateAdded: '2024-01-01T00:00:00.000Z',
      };

      const book = Book.fromJSON(data);

      expect(book.id).toBe('1');
      expect(book.title).toBe('Test');
      expect(book.dateAdded).toBe('2024-01-01T00:00:00.000Z');
    });
  });

  describe('validate', () => {
    it('should validate correct book data', () => {
      const result = Book.validate({
        title: 'Test',
        author: 'Author',
        pages: 100,
        currentPage: 50,
      });

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject empty title', () => {
      const result = Book.validate({ title: '', author: 'Author' });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Title is required');
    });

    it('should reject empty author', () => {
      const result = Book.validate({ title: 'Test', author: '' });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Author is required');
    });

    it('should reject invalid pages', () => {
      const result = Book.validate({ title: 'Test', author: 'Author', pages: 0 });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Pages must be greater than 0');
    });
  });
});
