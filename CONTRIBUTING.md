# Contributing to Personal Library Manager

First off, thank you for considering contributing to Personal Library Manager! It's people like you that make it such a great tool.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How to Contribute](#how-to-contribute)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Pull Request Process](#pull-request-process)
- [Community](#community)

## Code of Conduct

This project and everyone participating in it is governed by our [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## Getting Started

### Prerequisites

- Node.js 18+ and npm 9+
- Git
- A code editor (VS Code recommended)

### Setup

```bash
# Fork and clone the repository
git clone https://github.com/YOUR_USERNAME/bookshelf-manager.git
cd bookshelf-manager

# Install dependencies
npm install

# Start development server
npm run dev
```

## How to Contribute

### Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates. When creating a bug report, include:

- **Clear title and description**
- **Steps to reproduce** the bug
- **Expected vs actual behavior**
- **Screenshots** if applicable
- **Environment details** (browser, OS, version)

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, include:

- **Clear title and description**
- **Use case** - why is this enhancement needed?
- **Proposed solution**
- **Alternative solutions** considered
- **Mockups/wireframes** if applicable

### Your First Code Contribution

Unsure where to start? Look for issues labeled:
- `good first issue` - Easy issues perfect for newcomers
- `help wanted` - Issues where we need community help
- `bug` - Bug fixes are always appreciated

## Development Workflow

### 1. Create a Branch

```bash
# Create a feature branch
git checkout -b feature/your-feature-name

# Or a bugfix branch
git checkout -b fix/bug-description
```

### 2. Make Your Changes

- Follow our [coding standards](#coding-standards)
- Write tests for new features
- Update documentation as needed
- Keep commits small and focused

### 3. Test Your Changes

```bash
# Run all tests
npm test

# Run E2E tests
npm run test:e2e

# Check types
npm run type-check

# Lint code
npm run lint

# Format code
npm run format
```

### 4. Commit Your Changes

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```bash
# Format: <type>(<scope>): <subject>

git commit -m "feat: add book cover upload functionality"
git commit -m "fix: resolve search filter bug"
git commit -m "docs: update README with new features"
git commit -m "test: add tests for Book model"
git commit -m "refactor: simplify storage service logic"
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `test`: Adding or updating tests
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `style`: Code style changes (formatting)
- `chore`: Maintenance tasks

### 5. Push and Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

## Coding Standards

### TypeScript

- Use strict TypeScript mode
- Avoid `any` - use proper types
- Use interfaces for objects
- Document complex types

```typescript
// ✅ Good
interface BookData {
  id: string;
  title: string;
  author: string;
}

// ❌ Bad
const book: any = { ... };
```

### Code Style

We use ESLint and Prettier. Run before committing:

```bash
npm run lint:fix
npm run format
```

**Key principles:**
- Write clean, readable code
- Use meaningful variable names
- Keep functions small and focused
- Comment complex logic
- Prefer functional programming
- Avoid mutation when possible

### File Organization

```
src/
├── models/          # Data models
├── services/        # Business logic
├── controllers/     # UI controllers
├── utils/           # Utility functions
├── types/           # TypeScript types
└── __tests__/       # Test files
```

### Naming Conventions

- **Files**: PascalCase for classes, camelCase for utilities
- **Functions**: camelCase, descriptive names
- **Classes**: PascalCase
- **Constants**: UPPER_SNAKE_CASE
- **Types/Interfaces**: PascalCase

## Testing Guidelines

### Unit Tests

Write unit tests for:
- Models (Book, Library)
- Services (StorageService, LibraryService)
- Utilities (security, theme, i18n)

```typescript
describe('Book', () => {
  it('should calculate progress correctly', () => {
    const book = new Book('1', 'Test', 'Author', 100, 50);
    expect(book.getProgress()).toBe(50);
  });
});
```

### E2E Tests

Write E2E tests for:
- Critical user flows
- Complex interactions
- Cross-browser compatibility

```typescript
test('should add a new book', async ({ page }) => {
  await page.click('#addBookBtn');
  await page.fill('#bookTitle', 'Test Book');
  await page.click('#submitBtn');
  await expect(page.locator('.book-card')).toBeVisible();
});
```

### Test Coverage

- Aim for 90%+ coverage
- All new features must have tests
- Fix bugs with tests first (TDD)

## Pull Request Process

### Before Submitting

- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] Tests added/updated
- [ ] All tests pass
- [ ] No linter errors
- [ ] Build succeeds

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
How to test these changes

## Screenshots
If applicable

## Checklist
- [ ] Tests pass
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

### Review Process

1. **Automated checks** run on PR creation
2. **Maintainer review** (1-2 business days)
3. **Feedback** incorporated
4. **Approval** and merge

### After Merge

- Your contribution will be in the next release
- You'll be added to contributors list
- Thank you! 🎉

## Development Tips

### VS Code Extensions

Recommended extensions:
- ESLint
- Prettier
- TypeScript and JavaScript Language Features
- Playwright Test for VS Code

### Debugging

```bash
# Debug tests
npm run test:watch

# Debug E2E with UI
npm run test:e2e:ui

# Debug in browser
npm run dev
# Then use Chrome DevTools
```

### Common Issues

**Problem**: Tests fail locally
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Problem**: Type errors
```bash
# Rebuild TypeScript
npm run type-check
```

## Community

### Getting Help

- 💬 [GitHub Discussions](https://github.com/username/bookshelf-manager/discussions) - Q&A and ideas
- 🐛 [GitHub Issues](https://github.com/username/bookshelf-manager/issues) - Bug reports
- 📧 Email: support@example.com

### Contributors

See our amazing [Contributors](https://github.com/username/bookshelf-manager/graphs/contributors) list!

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

## Thank You! ❤️

Your contributions make this project better for everyone. We appreciate your time and effort!
