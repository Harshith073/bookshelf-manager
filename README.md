# Personal Library Manager

A web-based personal library application for tracking books, authors, and reading progress with powerful search and filtering capabilities.

## Features

- **Book Management**: Add, edit, and delete books from your library
- **Author Tracking**: Organize books by author
- **Reading Progress**: Track reading status (Not Started, Reading, Completed)
- **Search**: Quick search across book titles and authors
- **Filtering**: Filter books by reading status and author
- **Data Persistence**: Automatic saving using browser LocalStorage
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Getting Started

1. Open `index.html` in your web browser
2. Start adding books to your personal library
3. Track your reading progress and search through your collection

## Usage

### Adding a Book
1. Click the "Add New Book" button
2. Fill in the book details (title, author, pages, status)
3. Click "Add Book" to save

### Editing a Book
1. Click the "Edit" button on any book card
2. Modify the details in the form
3. Click "Update Book" to save changes

### Searching and Filtering
- Use the search bar to find books by title or author
- Select a status filter to view books by reading progress
- Select an author filter to view books by a specific author
- Combine filters for more specific results

## Technical Details

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Storage**: Browser LocalStorage API
- **Architecture**: Object-oriented design with Book and Library classes

## Browser Compatibility

Works on all modern browsers that support LocalStorage:
- Chrome/Edge 4+
- Firefox 3.5+
- Safari 4+
- Opera 11.5+

## License

MIT
