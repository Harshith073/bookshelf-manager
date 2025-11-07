// Book Class
class Book {
    constructor(id, title, author, pages = null, currentPage = 0, status = 'not-started', genre = '', notes = '') {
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

    getProgress() {
        if (!this.pages || this.pages === 0) return 0;
        return Math.min(Math.round((this.currentPage / this.pages) * 100), 100);
    }

    updateProgress(currentPage) {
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
}

// Library Class
class Library {
    constructor() {
        this.books = [];
        this.loadFromStorage();
    }

    addBook(bookData) {
        const id = Date.now().toString();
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
        this.saveToStorage();
        return book;
    }

    updateBook(id, bookData) {
        const bookIndex = this.books.findIndex(book => book.id === id);
        if (bookIndex !== -1) {
            const existingBook = this.books[bookIndex];
            this.books[bookIndex] = new Book(
                id,
                bookData.title,
                bookData.author,
                bookData.pages,
                bookData.currentPage,
                bookData.status,
                bookData.genre,
                bookData.notes
            );
            this.books[bookIndex].dateAdded = existingBook.dateAdded;
            this.saveToStorage();
            return this.books[bookIndex];
        }
        return null;
    }

    deleteBook(id) {
        this.books = this.books.filter(book => book.id !== id);
        this.saveToStorage();
    }

    getBook(id) {
        return this.books.find(book => book.id === id);
    }

    getAllBooks() {
        return this.books;
    }

    getAuthors() {
        const authors = [...new Set(this.books.map(book => book.author))];
        return authors.sort();
    }

    searchBooks(query) {
        const lowercaseQuery = query.toLowerCase().trim();
        if (!lowercaseQuery) return this.books;

        return this.books.filter(book =>
            book.title.toLowerCase().includes(lowercaseQuery) ||
            book.author.toLowerCase().includes(lowercaseQuery) ||
            book.genre.toLowerCase().includes(lowercaseQuery)
        );
    }

    filterByStatus(status) {
        if (status === 'all') return this.books;
        return this.books.filter(book => book.status === status);
    }

    filterByAuthor(author) {
        if (author === 'all') return this.books;
        return this.books.filter(book => book.author === author);
    }

    getStatistics() {
        return {
            total: this.books.length,
            reading: this.books.filter(b => b.status === 'reading').length,
            completed: this.books.filter(b => b.status === 'completed').length,
            notStarted: this.books.filter(b => b.status === 'not-started').length
        };
    }

    saveToStorage() {
        try {
            localStorage.setItem('libraryBooks', JSON.stringify(this.books));
        } catch (error) {
            console.error('Error saving to localStorage:', error);
        }
    }

    loadFromStorage() {
        try {
            const stored = localStorage.getItem('libraryBooks');
            if (stored) {
                const parsed = JSON.parse(stored);
                this.books = parsed.map(data => {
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
                });
            }
        } catch (error) {
            console.error('Error loading from localStorage:', error);
            this.books = [];
        }
    }
}

// UI Controller
class UIController {
    constructor(library) {
        this.library = library;
        this.currentBookId = null;
        this.currentFilters = {
            search: '',
            status: 'all',
            author: 'all'
        };
        this.initializeElements();
        this.attachEventListeners();
        this.render();
    }

    initializeElements() {
        // Modal elements
        this.modal = document.getElementById('bookFormModal');
        this.modalTitle = document.getElementById('formTitle');
        this.closeBtn = document.querySelector('.close');
        this.addBookBtn = document.getElementById('addBookBtn');
        this.cancelBtn = document.getElementById('cancelBtn');

        // Form elements
        this.bookForm = document.getElementById('bookForm');
        this.submitBtn = document.getElementById('submitBtn');

        // Input elements
        this.titleInput = document.getElementById('bookTitle');
        this.authorInput = document.getElementById('bookAuthor');
        this.pagesInput = document.getElementById('bookPages');
        this.currentPageInput = document.getElementById('currentPage');
        this.statusInput = document.getElementById('bookStatus');
        this.genreInput = document.getElementById('bookGenre');
        this.notesInput = document.getElementById('bookNotes');

        // Filter elements
        this.searchInput = document.getElementById('searchInput');
        this.statusFilter = document.getElementById('statusFilter');
        this.authorFilter = document.getElementById('authorFilter');

        // Display elements
        this.booksContainer = document.getElementById('booksContainer');
        this.emptyState = document.getElementById('emptyState');

        // Stats elements
        this.totalBooksEl = document.getElementById('totalBooks');
        this.readingBooksEl = document.getElementById('readingBooks');
        this.completedBooksEl = document.getElementById('completedBooks');
    }

    attachEventListeners() {
        // Modal controls
        this.addBookBtn.addEventListener('click', () => this.openAddBookModal());
        this.closeBtn.addEventListener('click', () => this.closeModal());
        this.cancelBtn.addEventListener('click', () => this.closeModal());

        // Form submission
        this.bookForm.addEventListener('submit', (e) => this.handleFormSubmit(e));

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
    }

    updateStatusFromProgress() {
        const pages = parseInt(this.pagesInput.value) || 0;
        const currentPage = parseInt(this.currentPageInput.value) || 0;

        if (pages > 0) {
            if (currentPage === 0) {
                this.statusInput.value = 'not-started';
            } else if (currentPage >= pages) {
                this.statusInput.value = 'completed';
                this.currentPageInput.value = pages;
            } else if (currentPage > 0) {
                this.statusInput.value = 'reading';
            }
        }
    }

    openAddBookModal() {
        this.currentBookId = null;
        this.modalTitle.textContent = 'Add New Book';
        this.submitBtn.textContent = 'Add Book';
        this.bookForm.reset();
        this.modal.classList.add('active');
    }

    openEditBookModal(bookId) {
        const book = this.library.getBook(bookId);
        if (!book) return;

        this.currentBookId = bookId;
        this.modalTitle.textContent = 'Edit Book';
        this.submitBtn.textContent = 'Update Book';

        // Populate form
        this.titleInput.value = book.title;
        this.authorInput.value = book.author;
        this.pagesInput.value = book.pages || '';
        this.currentPageInput.value = book.currentPage || 0;
        this.statusInput.value = book.status;
        this.genreInput.value = book.genre || '';
        this.notesInput.value = book.notes || '';

        this.modal.classList.add('active');
    }

    closeModal() {
        this.modal.classList.remove('active');
        this.bookForm.reset();
        this.currentBookId = null;
    }

    handleFormSubmit(e) {
        e.preventDefault();

        const bookData = {
            title: this.titleInput.value.trim(),
            author: this.authorInput.value.trim(),
            pages: parseInt(this.pagesInput.value) || null,
            currentPage: parseInt(this.currentPageInput.value) || 0,
            status: this.statusInput.value,
            genre: this.genreInput.value.trim(),
            notes: this.notesInput.value.trim()
        };

        // Validation
        if (!bookData.title || !bookData.author) {
            alert('Please fill in the required fields (Title and Author)');
            return;
        }

        if (bookData.pages && bookData.currentPage > bookData.pages) {
            bookData.currentPage = bookData.pages;
        }

        if (this.currentBookId) {
            this.library.updateBook(this.currentBookId, bookData);
        } else {
            this.library.addBook(bookData);
        }

        this.closeModal();
        this.render();
    }

    handleSearch() {
        this.currentFilters.search = this.searchInput.value;
        this.render();
    }

    handleStatusFilter() {
        this.currentFilters.status = this.statusFilter.value;
        this.render();
    }

    handleAuthorFilter() {
        this.currentFilters.author = this.authorFilter.value;
        this.render();
    }

    applyFilters(books) {
        let filtered = books;

        // Apply search
        if (this.currentFilters.search) {
            filtered = filtered.filter(book =>
                book.title.toLowerCase().includes(this.currentFilters.search.toLowerCase()) ||
                book.author.toLowerCase().includes(this.currentFilters.search.toLowerCase()) ||
                book.genre.toLowerCase().includes(this.currentFilters.search.toLowerCase())
            );
        }

        // Apply status filter
        if (this.currentFilters.status !== 'all') {
            filtered = filtered.filter(book => book.status === this.currentFilters.status);
        }

        // Apply author filter
        if (this.currentFilters.author !== 'all') {
            filtered = filtered.filter(book => book.author === this.currentFilters.author);
        }

        return filtered;
    }

    updateAuthorFilter() {
        const authors = this.library.getAuthors();
        const currentValue = this.authorFilter.value;

        this.authorFilter.innerHTML = '<option value="all">All Authors</option>';
        authors.forEach(author => {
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

    updateStatistics() {
        const stats = this.library.getStatistics();
        this.totalBooksEl.textContent = stats.total;
        this.readingBooksEl.textContent = stats.reading;
        this.completedBooksEl.textContent = stats.completed;
    }

    createBookCard(book) {
        const card = document.createElement('div');
        card.className = 'book-card';

        const statusClass = `status-${book.status}`;
        const statusText = book.status.split('-').map(word =>
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');

        let progressHTML = '';
        if (book.pages) {
            const progress = book.getProgress();
            progressHTML = `
                <div class="progress-bar-container">
                    <div class="progress-bar">
                        <div class="progress-bar-fill" style="width: ${progress}%"></div>
                    </div>
                    <div class="progress-text">${book.currentPage} / ${book.pages} pages (${progress}%)</div>
                </div>
            `;
        }

        let notesHTML = '';
        if (book.notes) {
            notesHTML = `<div class="book-notes">"${book.notes}"</div>`;
        }

        card.innerHTML = `
            <div class="book-header">
                <div class="book-title">${this.escapeHtml(book.title)}</div>
                <div class="book-author">by ${this.escapeHtml(book.author)}</div>
            </div>

            <div class="book-details">
                <div class="book-detail">
                    <span class="detail-label">Status:</span>
                    <span class="book-status ${statusClass}">${statusText}</span>
                </div>
                ${book.genre ? `
                    <div class="book-detail">
                        <span class="detail-label">Genre:</span>
                        <span>${this.escapeHtml(book.genre)}</span>
                    </div>
                ` : ''}
            </div>

            ${progressHTML}
            ${notesHTML}

            <div class="book-actions">
                <button class="btn btn-success edit-btn" data-id="${book.id}">Edit</button>
                <button class="btn btn-danger delete-btn" data-id="${book.id}">Delete</button>
            </div>
        `;

        // Attach event listeners
        card.querySelector('.edit-btn').addEventListener('click', () => {
            this.openEditBookModal(book.id);
        });

        card.querySelector('.delete-btn').addEventListener('click', () => {
            this.deleteBook(book.id);
        });

        return card;
    }

    deleteBook(bookId) {
        const book = this.library.getBook(bookId);
        if (book && confirm(`Are you sure you want to delete "${book.title}"?`)) {
            this.library.deleteBook(bookId);
            this.render();
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    render() {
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
                    <div class="empty-icon">🔍</div>
                    <h3>No books found</h3>
                    <p>Try adjusting your search or filters</p>
                `;
            } else {
                this.emptyState.innerHTML = `
                    <div class="empty-icon">📖</div>
                    <h3>Your library is empty</h3>
                    <p>Start building your personal library by adding your first book!</p>
                `;
            }
        } else {
            this.emptyState.classList.remove('active');
            this.booksContainer.style.display = 'grid';

            // Render book cards
            filteredBooks.forEach(book => {
                const bookCard = this.createBookCard(book);
                this.booksContainer.appendChild(bookCard);
            });
        }
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    const library = new Library();
    const ui = new UIController(library);

    // Make library accessible for debugging
    window.library = library;
    window.ui = ui;
});
