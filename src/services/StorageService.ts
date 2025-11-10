import { openDB, type IDBPDatabase } from 'idb';

import type { BookData } from '@/types';

const DB_NAME = 'PersonalLibrary';
const DB_VERSION = 1;
const BOOKS_STORE = 'books';

/**
 * IndexedDB-based storage service for offline-first data persistence
 */
export class StorageService {
  private db: IDBPDatabase | null = null;
  private initPromise: Promise<void> | null = null;

  /**
   * Initialize the database connection
   */
  async init(): Promise<void> {
    if (this.db) {
      return;
    }

    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = (async () => {
      try {
        this.db = await openDB(DB_NAME, DB_VERSION, {
          upgrade(db) {
            if (!db.objectStoreNames.contains(BOOKS_STORE)) {
              const store = db.createObjectStore(BOOKS_STORE, { keyPath: 'id' });
              store.createIndex('author', 'author', { unique: false });
              store.createIndex('status', 'status', { unique: false });
              store.createIndex('dateAdded', 'dateAdded', { unique: false });
            }
          },
        });

        // Migrate from localStorage if exists
        await this.migrateFromLocalStorage();
      } catch (error) {
        console.error('Failed to initialize database:', error);
        throw error;
      }
    })();

    return this.initPromise;
  }

  /**
   * Migrate data from localStorage to IndexedDB
   */
  private async migrateFromLocalStorage(): Promise<void> {
    try {
      const localData = localStorage.getItem('libraryBooks');
      if (localData && this.db) {
        const books = JSON.parse(localData) as BookData[];
        const tx = this.db.transaction(BOOKS_STORE, 'readwrite');
        await Promise.all(books.map((book) => tx.store.put(book)));
        await tx.done;
        localStorage.removeItem('libraryBooks'); // Clean up
        console.warn('Migrated data from localStorage to IndexedDB');
      }
    } catch (error) {
      console.error('Migration from localStorage failed:', error);
    }
  }

  /**
   * Save a book to the database
   */
  async saveBook(book: BookData): Promise<void> {
    await this.init();
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    await this.db.put(BOOKS_STORE, book);
  }

  /**
   * Get a book by ID
   */
  async getBook(id: string): Promise<BookData | undefined> {
    await this.init();
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    return this.db.get(BOOKS_STORE, id);
  }

  /**
   * Get all books
   */
  async getAllBooks(): Promise<BookData[]> {
    await this.init();
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    return this.db.getAll(BOOKS_STORE);
  }

  /**
   * Delete a book by ID
   */
  async deleteBook(id: string): Promise<void> {
    await this.init();
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    await this.db.delete(BOOKS_STORE, id);
  }

  /**
   * Delete all books
   */
  async clearAll(): Promise<void> {
    await this.init();
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    await this.db.clear(BOOKS_STORE);
  }

  /**
   * Get books by author
   */
  async getBooksByAuthor(author: string): Promise<BookData[]> {
    await this.init();
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    return this.db.getAllFromIndex(BOOKS_STORE, 'author', author);
  }

  /**
   * Get books by status
   */
  async getBooksByStatus(status: string): Promise<BookData[]> {
    await this.init();
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    return this.db.getAllFromIndex(BOOKS_STORE, 'status', status);
  }

  /**
   * Close the database connection
   */
  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
      this.initPromise = null;
    }
  }
}

// Singleton instance
export const storageService = new StorageService();
