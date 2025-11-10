import type { BookData, ReadingStatus } from '@/types';

/**
 * Book model representing a book in the library
 */
export class Book {
  public readonly id: string;
  public title: string;
  public author: string;
  public pages: number | null;
  public currentPage: number;
  public status: ReadingStatus;
  public genre: string;
  public notes: string;
  public dateAdded: string;

  constructor(
    id: string,
    title: string,
    author: string,
    pages: number | null = null,
    currentPage = 0,
    status: ReadingStatus = 'not-started',
    genre = '',
    notes = ''
  ) {
    this.id = id;
    this.title = title;
    this.author = author;
    this.pages = pages;
    this.currentPage = currentPage;
    this.status = status;
    this.genre = genre;
    this.notes = notes;
    this.dateAdded = new Date().toISOString();
  }

  /**
   * Calculate reading progress as a percentage
   * @returns Progress percentage (0-100)
   */
  getProgress(): number {
    if (!this.pages || this.pages === 0) {
      return 0;
    }
    return Math.min(Math.round((this.currentPage / this.pages) * 100), 100);
  }

  /**
   * Update reading progress and auto-update status
   * @param currentPage - The current page number
   */
  updateProgress(currentPage: number): void {
    this.currentPage = Math.min(currentPage, this.pages || currentPage);

    // Auto-update status based on progress
    if (this.currentPage === 0) {
      this.status = 'not-started';
    } else if (this.pages && this.currentPage >= this.pages) {
      this.status = 'completed';
      this.currentPage = this.pages;
    } else if (this.currentPage > 0) {
      this.status = 'reading';
    }
  }

  /**
   * Convert book to plain object for storage
   * @returns Plain object representation
   */
  toJSON(): BookData {
    return {
      id: this.id,
      title: this.title,
      author: this.author,
      pages: this.pages,
      currentPage: this.currentPage,
      status: this.status,
      genre: this.genre,
      notes: this.notes,
      dateAdded: this.dateAdded,
    };
  }

  /**
   * Create a Book instance from stored data
   * @param data - Stored book data
   * @returns New Book instance
   */
  static fromJSON(data: BookData): Book {
    const book = new Book(
      data.id,
      data.title,
      data.author,
      data.pages,
      data.currentPage,
      data.status,
      data.genre,
      data.notes
    );
    book.dateAdded = data.dateAdded;
    return book;
  }

  /**
   * Validate book data
   * @param data - Data to validate
   * @returns Validation result with errors
   */
  static validate(data: Partial<BookData>): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!data.title || data.title.trim().length === 0) {
      errors.push('Title is required');
    }

    if (!data.author || data.author.trim().length === 0) {
      errors.push('Author is required');
    }

    if (data.pages !== null && data.pages !== undefined && data.pages < 1) {
      errors.push('Pages must be greater than 0');
    }

    if (
      data.currentPage !== undefined &&
      data.currentPage < 0
    ) {
      errors.push('Current page cannot be negative');
    }

    if (
      data.pages &&
      data.currentPage !== undefined &&
      data.currentPage > data.pages
    ) {
      errors.push('Current page cannot exceed total pages');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
