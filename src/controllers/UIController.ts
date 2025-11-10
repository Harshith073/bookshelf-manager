import type { Book } from '@/models/Book';
import type { LibraryService } from '@/services/LibraryService';
import type { BookFormData, FilterOptions, ReadingStatus } from '@/types';
import { escapeHTML, sanitizeInput } from '@/utils/security';
import { t } from '@/utils/i18n';
import { errorTracker } from '@/utils/monitoring';

/**
 * UI Controller managing the user interface
 */
export class UIController {
  private library: LibraryService;
  private currentBookId: string | null = null;
  private currentFilters: FilterOptions = {
    search: '',
    status: 'all',
    author: 'all',
  };

  // DOM elements
  private modal!: HTMLElement;
  private modalTitle!: HTMLElement;
  private closeBtn!: HTMLElement;
  private addBookBtn!: HTMLElement;
  private cancelBtn!: HTMLElement;
  private bookForm!: HTMLFormElement;
  private submitBtn!: HTMLButtonElement;
  private titleInput!: HTMLInputElement;
  private authorInput!: HTMLInputElement;
  private pagesInput!: HTMLInputElement;
  private currentPageInput!: HTMLInputElement;
  private statusInput!: HTMLSelectElement;
  private genreInput!: HTMLInputElement;
  private notesInput!: HTMLTextAreaElement;
  private searchInput!: HTMLInputElement;
  private statusFilter!: HTMLSelectElement;
  private authorFilter!: HTMLSelectElement;
  private booksContainer!: HTMLElement;
  private emptyState!: HTMLElement;
  private totalBooksEl!: HTMLElement;
  private readingBooksEl!: HTMLElement;
  private completedBooksEl!: HTMLElement;

  constructor(library: LibraryService) {
    this.library = library;
  }

  /**
   * Initialize the UI Controller
   */
  init(): void {
    this.initializeElements();
    this.attachEventListeners();
    this.render();
  }

  /**
   * Initialize DOM element references
   */
  private initializeElements(): void {
    this.modal = this.getElement('bookFormModal');
    this.modalTitle = this.getElement('formTitle');
    this.closeBtn = this.getElement('close-btn') as HTMLElement;
    this.addBookBtn = this.getElement('addBookBtn');
    this.cancelBtn = this.getElement('cancelBtn');
    this.bookForm = this.getElement('bookForm') as HTMLFormElement;
    this.submitBtn = this.getElement('submitBtn') as HTMLButtonElement;
    this.titleInput = this.getElement('bookTitle') as HTMLInputElement;
    this.authorInput = this.getElement('bookAuthor') as HTMLInputElement;
    this.pagesInput = this.getElement('bookPages') as HTMLInputElement;
    this.currentPageInput = this.getElement('currentPage') as HTMLInputElement;
    this.statusInput = this.getElement('bookStatus') as HTMLSelectElement;
    this.genreInput = this.getElement('bookGenre') as HTMLInputElement;
    this.notesInput = this.getElement('bookNotes') as HTMLTextAreaElement;
    this.searchInput = this.getElement('searchInput') as HTMLInputElement;
    this.statusFilter = this.getElement('statusFilter') as HTMLSelectElement;
    this.authorFilter = this.getElement('authorFilter') as HTMLSelectElement;
    this.booksContainer = this.getElement('booksContainer');
    this.emptyState = this.getElement('emptyState');
    this.totalBooksEl = this.getElement('totalBooks');
    this.readingBooksEl = this.getElement('readingBooks');
    this.completedBooksEl = this.getElement('completedBooks');
  }

  /**
   * Get an element by ID with error handling
   */
  private getElement(id: string): HTMLElement {
    const element = document.getElementById(id);
    if (!element) {
      const error = new Error(`Element not found: ${id}`);
      errorTracker.captureError(error, { component: 'UIController', action: 'getElement' });
      throw error;
    }
    return element;
  }

  /**
   * Attach event listeners
   */
  private attachEventListeners(): void {
    // Modal controls
    this.addBookBtn.addEventListener('click', () => this.openAddBookModal());
    this.closeBtn.addEventListener('click', () => this.closeModal());
    this.cancelBtn.addEventListener('click', () => this.closeModal());

    // Form submission
    this.bookForm.addEventListener('submit', (e) => void this.handleFormSubmit(e));

    // Auto-update status when current page changes
    this.currentPageInput.addEventListener('input', () => this.updateStatusFromProgress());
    this.pagesInput.addEventListener('input', () => this.updateStatusFromProgress());

    // Search and filters
    this.searchInput.addEventListener('input', () => this.handleSearch());
    this.statusFilter.addEventListener('change', () => this.handleStatusFilter());
    this.authorFilter.addEventListener('change', () => this.handleAuthorFilter());

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
      if (e.target === this.modal) {
        this.closeModal();
      }
    });

    // Keyboard accessibility
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modal.classList.contains('active')) {
        this.closeModal();
      }
    });
  }

  /**
   * Update status based on progress
   */
  private updateStatusFromProgress(): void {
    const pages = parseInt(this.pagesInput.value) || 0;
    const currentPage = parseInt(this.currentPageInput.value) || 0;

    if (pages > 0) {
      if (currentPage === 0) {
        this.statusInput.value = 'not-started';
      } else if (currentPage >= pages) {
        this.statusInput.value = 'completed';
        this.currentPageInput.value = pages.toString();
      } else if (currentPage > 0) {
        this.statusInput.value = 'reading';
      }
    }
  }

  /**
   * Open add book modal
   */
  private openAddBookModal(): void {
    this.currentBookId = null;
    this.modalTitle.textContent = 'Add New Book';
    this.submitBtn.textContent = 'Add Book';
    this.bookForm.reset();
    this.modal.classList.add('active');
    this.titleInput.focus();
  }

  /**
   * Open edit book modal
   */
  private openEditBookModal(bookId: string): void {
    const book = this.library.getBook(bookId);
    if (!book) {
      return;
    }

    this.currentBookId = bookId;
    this.modalTitle.textContent = 'Edit Book';
    this.submitBtn.textContent = 'Update Book';

    // Populate form
    this.titleInput.value = book.title;
    this.authorInput.value = book.author;
    this.pagesInput.value = book.pages?.toString() || '';
    this.currentPageInput.value = book.currentPage.toString();
    this.statusInput.value = book.status;
    this.genreInput.value = book.genre;
    this.notesInput.value = book.notes;

    this.modal.classList.add('active');
    this.titleInput.focus();
  }

  /**
   * Close modal
   */
  private closeModal(): void {
    this.modal.classList.remove('active');
    this.bookForm.reset();
    this.currentBookId = null;
  }

  /**
   * Handle form submission
   */
  private async handleFormSubmit(e: Event): Promise<void> {
    e.preventDefault();

    try {
      const bookData: BookFormData = {
        title: sanitizeInput(this.titleInput.value, 200),
        author: sanitizeInput(this.authorInput.value, 200),
        pages: parseInt(this.pagesInput.value) || null,
        currentPage: parseInt(this.currentPageInput.value) || 0,
        status: this.statusInput.value as ReadingStatus,
        genre: sanitizeInput(this.genreInput.value, 100),
        notes: sanitizeInput(this.notesInput.value, 1000),
      };

      if (this.currentBookId) {
        await this.library.updateBook(this.currentBookId, bookData);
        errorTracker.addBreadcrumb('Book updated', 'user-action', { bookId: this.currentBookId });
      } else {
        await this.library.addBook(bookData);
        errorTracker.addBreadcrumb('Book added', 'user-action', { title: bookData.title });
      }

      this.closeModal();
      this.render();
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      alert(`Error: ${errorMsg}`);
      errorTracker.captureError(
        error instanceof Error ? error : new Error(String(error)),
        { component: 'UIController', action: 'handleFormSubmit' }
      );
    }
  }

  /**
   * Handle search input
   */
  private handleSearch(): void {
    this.currentFilters.search = this.searchInput.value;
    this.render();
  }

  /**
   * Handle status filter change
   */
  private handleStatusFilter(): void {
    this.currentFilters.status = this.statusFilter.value as ReadingStatus | 'all';
    this.render();
  }

  /**
   * Handle author filter change
   */
  private handleAuthorFilter(): void {
    this.currentFilters.author = this.authorFilter.value;
    this.render();
  }

  /**
   * Apply all filters to books
   */
  private applyFilters(books: Book[]): Book[] {
    let filtered = books;

    // Apply search
    if (this.currentFilters.search) {
      const query = this.currentFilters.search.toLowerCase();
      filtered = filtered.filter(
        (book) =>
          book.title.toLowerCase().includes(query) ||
          book.author.toLowerCase().includes(query) ||
          book.genre.toLowerCase().includes(query)
      );
    }

    // Apply status filter
    if (this.currentFilters.status !== 'all') {
      filtered = filtered.filter((book) => book.status === this.currentFilters.status);
    }

    // Apply author filter
    if (this.currentFilters.author !== 'all') {
      filtered = filtered.filter((book) => book.author === this.currentFilters.author);
    }

    return filtered;
  }

  /**
   * Update author filter dropdown
   */
  private updateAuthorFilter(): void {
    const authors = this.library.getAuthors();
    const currentValue = this.authorFilter.value;

    this.authorFilter.innerHTML = '<option value="all">All Authors</option>';
    authors.forEach((author) => {
      const option = document.createElement('option');
      option.value = author;
      option.textContent = author;
      this.authorFilter.appendChild(option);
    });

    // Restore previous selection if it still exists
    if (authors.includes(currentValue)) {
      this.authorFilter.value = currentValue;
    }
  }

  /**
   * Update statistics display
   */
  private updateStatistics(): void {
    const stats = this.library.getStatistics();
    this.totalBooksEl.textContent = stats.total.toString();
    this.readingBooksEl.textContent = stats.reading.toString();
    this.completedBooksEl.textContent = stats.completed.toString();
  }

  /**
   * Create a book card element
   */
  private createBookCard(book: Book): HTMLElement {
    const card = document.createElement('div');
    card.className = 'book-card';
    card.setAttribute('role', 'article');
    card.setAttribute('aria-label', `Book: ${book.title} by ${book.author}`);

    const statusClass = `status-${book.status}`;
    const statusText = book.status
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

    let progressHTML = '';
    if (book.pages) {
      const progress = book.getProgress();
      progressHTML = `
        <div class="progress-bar-container">
          <div class="progress-bar" role="progressbar" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100">
            <div class="progress-bar-fill" style="width: ${progress}%"></div>
          </div>
          <div class="progress-text">${book.currentPage} / ${book.pages} pages (${progress}%)</div>
        </div>
      `;
    }

    let notesHTML = '';
    if (book.notes) {
      notesHTML = `<div class="book-notes">"${escapeHTML(book.notes)}"</div>`;
    }

    card.innerHTML = `
      <div class="book-header">
        <div class="book-title">${escapeHTML(book.title)}</div>
        <div class="book-author">by ${escapeHTML(book.author)}</div>
      </div>

      <div class="book-details">
        <div class="book-detail">
          <span class="detail-label">Status:</span>
          <span class="book-status ${statusClass}">${statusText}</span>
        </div>
        ${
          book.genre
            ? `
          <div class="book-detail">
            <span class="detail-label">Genre:</span>
            <span>${escapeHTML(book.genre)}</span>
          </div>
        `
            : ''
        }
      </div>

      ${progressHTML}
      ${notesHTML}

      <div class="book-actions">
        <button class="btn btn-success edit-btn" data-id="${book.id}" aria-label="Edit ${book.title}">
          ${t('buttons.edit')}
        </button>
        <button class="btn btn-danger delete-btn" data-id="${book.id}" aria-label="Delete ${book.title}">
          ${t('buttons.delete')}
        </button>
      </div>
    `;

    // Attach event listeners
    const editBtn = card.querySelector('.edit-btn');
    const deleteBtn = card.querySelector('.delete-btn');

    if (editBtn) {
      editBtn.addEventListener('click', () => {
        this.openEditBookModal(book.id);
      });
    }

    if (deleteBtn) {
      deleteBtn.addEventListener('click', () => {
        void this.deleteBook(book.id);
      });
    }

    return card;
  }

  /**
   * Delete a book
   */
  private async deleteBook(bookId: string): Promise<void> {
    const book = this.library.getBook(bookId);
    if (!book) {
      return;
    }

    if (confirm(`Are you sure you want to delete "${book.title}"?`)) {
      try {
        await this.library.deleteBook(bookId);
        errorTracker.addBreadcrumb('Book deleted', 'user-action', { bookId });
        this.render();
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        alert(`Error deleting book: ${errorMsg}`);
        errorTracker.captureError(
          error instanceof Error ? error : new Error(String(error)),
          { component: 'UIController', action: 'deleteBook' }
        );
      }
    }
  }

  /**
   * Render the UI
   */
  render(): void {
    // Update author filter
    this.updateAuthorFilter();

    // Update statistics
    this.updateStatistics();

    // Get and filter books
    const allBooks = this.library.getAllBooks();
    const filteredBooks = this.applyFilters(allBooks);

    // Clear container
    this.booksContainer.innerHTML = '';

    // Show/hide empty state
    if (filteredBooks.length === 0) {
      this.emptyState.classList.add('active');
      this.booksContainer.style.display = 'none';

      if (allBooks.length > 0) {
        this.emptyState.innerHTML = `
          <div class="empty-icon" aria-hidden="true">🔍</div>
          <h3>No books found</h3>
          <p>Try adjusting your search or filters</p>
        `;
      } else {
        this.emptyState.innerHTML = `
          <div class="empty-icon" aria-hidden="true">📖</div>
          <h3>Your library is empty</h3>
          <p>Start building your personal library by adding your first book!</p>
        `;
      }
    } else {
      this.emptyState.classList.remove('active');
      this.booksContainer.style.display = 'grid';

      // Render book cards
      filteredBooks.forEach((book) => {
        const bookCard = this.createBookCard(book);
        this.booksContainer.appendChild(bookCard);
      });
    }
  }
}
