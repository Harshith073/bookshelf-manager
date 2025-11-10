import { Book } from '@/models/Book';
import { storageService } from '@/services/StorageService';
import type { BookData, BookFormData, LibraryStatistics } from '@/types';

/**
 * Library service managing the book collection
 */
export class LibraryService {
  private books: Book[] = [];
  private initialized = false;

  /**
   * Initialize the library by loading data from storage
   */
  async init(): Promise<void> {
    if (this.initialized) {
      return;
    }

    try {
      await storageService.init();
      const storedBooks = await storageService.getAllBooks();
      this.books = storedBooks.map((data) => Book.fromJSON(data));
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize library:', error);
      this.books = [];
      throw error;
    }
  }

  /**
   * Add a new book to the library
   */
  async addBook(bookData: BookFormData): Promise<Book> {
    const validation = Book.validate(bookData);
    if (!validation.valid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    const id = `book_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const book = new Book(
      id,
      bookData.title,
      bookData.author,
      bookData.pages,
      bookData.currentPage,
      bookData.status,
      bookData.genre,
      bookData.notes
    );

    this.books.push(book);
    await storageService.saveBook(book.toJSON());
    return book;
  }

  /**
   * Update an existing book
   */
  async updateBook(id: string, bookData: BookFormData): Promise<Book> {
    const validation = Book.validate(bookData);
    if (!validation.valid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    const bookIndex = this.books.findIndex((book) => book.id === id);
    if (bookIndex === -1) {
      throw new Error(`Book not found: ${id}`);
    }

    const existingBook = this.books[bookIndex];
    const updatedBook = new Book(
      id,
      bookData.title,
      bookData.author,
      bookData.pages,
      bookData.currentPage,
      bookData.status,
      bookData.genre,
      bookData.notes
    );
    updatedBook.dateAdded = existingBook!.dateAdded;

    this.books[bookIndex] = updatedBook;
    await storageService.saveBook(updatedBook.toJSON());
    return updatedBook;
  }

  /**
   * Delete a book from the library
   */
  async deleteBook(id: string): Promise<void> {
    const bookIndex = this.books.findIndex((book) => book.id === id);
    if (bookIndex === -1) {
      throw new Error(`Book not found: ${id}`);
    }

    this.books.splice(bookIndex, 1);
    await storageService.deleteBook(id);
  }

  /**
   * Get a book by ID
   */
  getBook(id: string): Book | undefined {
    return this.books.find((book) => book.id === id);
  }

  /**
   * Get all books
   */
  getAllBooks(): Book[] {
    return [...this.books];
  }

  /**
   * Get unique list of authors
   */
  getAuthors(): string[] {
    const authors = new Set(this.books.map((book) => book.author));
    return Array.from(authors).sort();
  }

  /**
   * Search books by query
   */
  searchBooks(query: string): Book[] {
    const lowercaseQuery = query.toLowerCase().trim();
    if (!lowercaseQuery) {
      return this.books;
    }

    return this.books.filter(
      (book) =>
        book.title.toLowerCase().includes(lowercaseQuery) ||
        book.author.toLowerCase().includes(lowercaseQuery) ||
        book.genre.toLowerCase().includes(lowercaseQuery)
    );
  }

  /**
   * Filter books by status
   */
  filterByStatus(status: string): Book[] {
    if (status === 'all') {
      return this.books;
    }
    return this.books.filter((book) => book.status === status);
  }

  /**
   * Filter books by author
   */
  filterByAuthor(author: string): Book[] {
    if (author === 'all') {
      return this.books;
    }
    return this.books.filter((book) => book.author === author);
  }

  /**
   * Get library statistics
   */
  getStatistics(): LibraryStatistics {
    return {
      total: this.books.length,
      reading: this.books.filter((b) => b.status === 'reading').length,
      completed: this.books.filter((b) => b.status === 'completed').length,
      notStarted: this.books.filter((b) => b.status === 'not-started').length,
    };
  }

  /**
   * Export all books as JSON
   */
  exportData(): string {
    const exportData = {
      version: '2.0.0',
      exportDate: new Date().toISOString(),
      books: this.books.map((book) => book.toJSON()),
    };
    return JSON.stringify(exportData, null, 2);
  }

  /**
   * Import books from JSON
   */
  async importData(jsonData: string): Promise<{ imported: number; errors: string[] }> {
    const errors: string[] = [];
    let imported = 0;

    try {
      const data = JSON.parse(jsonData) as { books: BookData[] };
      if (!data.books || !Array.isArray(data.books)) {
        throw new Error('Invalid import format');
      }

      for (const bookData of data.books) {
        try {
          const validation = Book.validate(bookData);
          if (!validation.valid) {
            errors.push(`Invalid book data: ${validation.errors.join(', ')}`);
            continue;
          }

          const book = Book.fromJSON(bookData);
          this.books.push(book);
          await storageService.saveBook(book.toJSON());
          imported++;
        } catch (error) {
          errors.push(`Failed to import book: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
    } catch (error) {
      errors.push(`Parse error: ${error instanceof Error ? error.message : String(error)}`);
    }

    return { imported, errors };
  }

  /**
   * Clear all books from the library
   */
  async clearAll(): Promise<void> {
    this.books = [];
    await storageService.clearAll();
  }
}

// Singleton instance
export const libraryService = new LibraryService();
