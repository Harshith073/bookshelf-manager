import { test, expect } from '@playwright/test';

test.describe('Personal Library Manager', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the app title', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Personal Library Manager');
  });

  test('should show empty state initially', async ({ page }) => {
    await expect(page.locator('.empty-state')).toBeVisible();
    await expect(page.locator('.empty-state')).toContainText('Your library is empty');
  });

  test('should open add book modal', async ({ page }) => {
    await page.click('#addBookBtn');
    await expect(page.locator('#bookFormModal')).toHaveClass(/active/);
    await expect(page.locator('#formTitle')).toContainText('Add New Book');
  });

  test('should add a new book', async ({ page }) => {
    // Open modal
    await page.click('#addBookBtn');

    // Fill form
    await page.fill('#bookTitle', 'Test Book');
    await page.fill('#bookAuthor', 'Test Author');
    await page.fill('#bookPages', '300');
    await page.fill('#currentPage', '100');
    await page.selectOption('#bookStatus', 'reading');
    await page.fill('#bookGenre', 'Fiction');
    await page.fill('#bookNotes', 'Great book!');

    // Submit
    await page.click('#submitBtn');

    // Verify book appears
    await expect(page.locator('.book-card')).toBeVisible();
    await expect(page.locator('.book-title')).toContainText('Test Book');
    await expect(page.locator('.book-author')).toContainText('Test Author');
  });

  test('should search for books', async ({ page }) => {
    // Add a book first
    await page.click('#addBookBtn');
    await page.fill('#bookTitle', 'Searchable Book');
    await page.fill('#bookAuthor', 'Searchable Author');
    await page.click('#submitBtn');

    // Search
    await page.fill('#searchInput', 'Searchable');
    await expect(page.locator('.book-card')).toBeVisible();

    // Search for non-existent
    await page.fill('#searchInput', 'NonExistent');
    await expect(page.locator('.empty-state')).toBeVisible();
  });

  test('should filter books by status', async ({ page }) => {
    // Add books with different statuses
    await page.click('#addBookBtn');
    await page.fill('#bookTitle', 'Book 1');
    await page.fill('#bookAuthor', 'Author 1');
    await page.selectOption('#bookStatus', 'reading');
    await page.click('#submitBtn');

    // Filter
    await page.selectOption('#statusFilter', 'reading');
    await expect(page.locator('.book-card')).toBeVisible();

    await page.selectOption('#statusFilter', 'completed');
    await expect(page.locator('.empty-state')).toBeVisible();
  });

  test('should toggle theme', async ({ page }) => {
    const html = page.locator('html');

    // Initially light theme (or system default)
    const initialTheme = await html.getAttribute('data-theme');

    // Click theme toggle
    await page.click('#themeToggle');

    // Verify theme changed
    const newTheme = await html.getAttribute('data-theme');
    expect(newTheme).not.toBe(initialTheme);
  });

  test('should edit a book', async ({ page }) => {
    // Add a book
    await page.click('#addBookBtn');
    await page.fill('#bookTitle', 'Original Title');
    await page.fill('#bookAuthor', 'Original Author');
    await page.click('#submitBtn');

    // Edit
    await page.click('.edit-btn');
    await page.fill('#bookTitle', 'Updated Title');
    await page.click('#submitBtn');

    // Verify
    await expect(page.locator('.book-title')).toContainText('Updated Title');
  });

  test('should delete a book', async ({ page }) => {
    // Add a book
    await page.click('#addBookBtn');
    await page.fill('#bookTitle', 'Book to Delete');
    await page.fill('#bookAuthor', 'Author');
    await page.click('#submitBtn');

    // Delete with confirmation
    page.on('dialog', (dialog) => dialog.accept());
    await page.click('.delete-btn');

    // Verify deleted
    await expect(page.locator('.empty-state')).toBeVisible();
  });

  test('should update statistics', async ({ page }) => {
    // Initially zero
    await expect(page.locator('#totalBooks')).toContainText('0');

    // Add a book
    await page.click('#addBookBtn');
    await page.fill('#bookTitle', 'Test Book');
    await page.fill('#bookAuthor', 'Test Author');
    await page.selectOption('#bookStatus', 'reading');
    await page.click('#submitBtn');

    // Verify stats
    await expect(page.locator('#totalBooks')).toContainText('1');
    await expect(page.locator('#readingBooks')).toContainText('1');
  });

  test('should be responsive', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('.container')).toBeVisible();
    await expect(page.locator('#addBookBtn')).toBeVisible();
  });

  test('should persist data across page reloads', async ({ page }) => {
    // Add a book
    await page.click('#addBookBtn');
    await page.fill('#bookTitle', 'Persistent Book');
    await page.fill('#bookAuthor', 'Persistent Author');
    await page.click('#submitBtn');

    // Reload
    await page.reload();

    // Verify book still exists
    await expect(page.locator('.book-title')).toContainText('Persistent Book');
  });
});
