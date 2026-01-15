# Contributing to 2easy Real Estate Dashboard

Thank you for your interest in contributing to 2easy! This document provides guidelines and instructions for contributing to the project.

## Development Setup

1. **Fork and clone the repository**
   ```bash
   git clone <your-fork-url>
   cd 2easy
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd frontend && npm install
   cd ../backend && npm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` files and fill in your credentials
   - See SETUP_GUIDE.md for detailed instructions

4. **Start development servers**
   ```bash
   npm run dev
   ```

## Development Workflow

### Branch Naming

- `feature/feature-name` - New features
- `fix/bug-description` - Bug fixes
- `refactor/description` - Code refactoring
- `docs/description` - Documentation updates
- `test/description` - Test additions/updates

### Commit Messages

Follow the conventional commits specification:

```
type(scope): subject

body (optional)

footer (optional)
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Test additions or updates
- `chore`: Maintenance tasks

**Examples:**
```
feat(dashboard): add property valuation chart
fix(auth): resolve token expiration issue
docs(readme): update installation instructions
test(properties): add unit tests for valuation service
```

### Code Style

- **TypeScript**: Use strict mode, avoid `any` type
- **React**: Use functional components and hooks
- **Formatting**: ESLint + Prettier (run `npm run lint`)
- **Naming**:
  - camelCase for variables and functions
  - PascalCase for components and classes
  - UPPER_CASE for constants

### Before Submitting

1. **Run tests**
   ```bash
   npm run test
   ```

2. **Check types**
   ```bash
   npm run type-check
   ```

3. **Lint code**
   ```bash
   npm run lint
   ```

4. **Test E2E (if UI changes)**
   ```bash
   npm run test:e2e
   ```

## Pull Request Process

1. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes**
   - Write clear, self-documenting code
   - Add comments for complex logic
   - Update documentation if needed

3. **Write tests**
   - Unit tests for new functions/components
   - Integration tests for API endpoints
   - E2E tests for critical user flows

4. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat(scope): description"
   ```

5. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Open a Pull Request**
   - Provide a clear title and description
   - Reference any related issues
   - Ensure all checks pass

### Pull Request Template

```markdown
## Description
Brief description of the changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
Describe how you tested the changes

## Checklist
- [ ] Code follows project style guidelines
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] All tests passing
- [ ] No TypeScript errors
- [ ] No ESLint warnings
```

## Architecture Guidelines

### Frontend

- **Components**: Keep components small and focused
- **Hooks**: Extract reusable logic into custom hooks
- **State**: Use React Query for server state, Zustand for client state
- **Styling**: Use Tailwind CSS classes, avoid inline styles
- **API Calls**: Use the centralized API service

### Backend

- **Layered Architecture**: Routes → Controllers → Services → Repositories
- **Error Handling**: Use AppError class for operational errors
- **Validation**: Use Zod schemas for all inputs
- **Logging**: Use Winston logger, not console.log
- **Database**: Access Supabase only through repository layer

### Database

- **Migrations**: All schema changes must have migrations
- **RLS**: Enable Row Level Security on all tables
- **Indexes**: Add indexes for foreign keys and frequently queried columns
- **Naming**: Use snake_case for database columns

## Testing Guidelines

### Unit Tests

- Test individual functions and components in isolation
- Mock external dependencies
- Aim for 80%+ code coverage

```typescript
// Example: frontend/src/utils/__tests__/calculations.test.ts
import { calculateROI } from '../calculations'

describe('calculateROI', () => {
  it('should calculate ROI correctly', () => {
    const result = calculateROI(100000, 5000)
    expect(result).toBe(5)
  })
})
```

### Integration Tests

- Test API endpoints with real database (test environment)
- Test data transformations
- Test authentication flows

```typescript
// Example: backend/tests/properties.test.ts
import request from 'supertest'
import app from '../src/index'

describe('POST /api/v1/properties', () => {
  it('should create a new property', async () => {
    const response = await request(app)
      .post('/api/v1/properties')
      .set('Authorization', 'Bearer token')
      .send({ address: '123 Main St', ... })

    expect(response.status).toBe(201)
    expect(response.body).toHaveProperty('id')
  })
})
```

### E2E Tests

- Test critical user flows
- Use Page Object Model
- Test on multiple browsers

```typescript
// Example: frontend/tests/e2e/onboarding.spec.ts
import { test, expect } from '@playwright/test'

test('user can complete onboarding', async ({ page }) => {
  await page.goto('/signup')
  await page.fill('input[name="email"]', 'test@example.com')
  // ... complete flow
  await expect(page).toHaveURL('/dashboard')
})
```

## Documentation

- **Code Comments**: Explain WHY, not WHAT
- **JSDoc/TSDoc**: Document public APIs
- **README**: Keep README.md up to date
- **API Docs**: Update OpenAPI spec for API changes

## Performance Guidelines

- **Frontend**:
  - Lazy load routes and heavy components
  - Optimize images (WebP, lazy loading)
  - Memoize expensive calculations
  - Use React Query for caching

- **Backend**:
  - Use database indexes
  - Implement pagination for lists
  - Cache frequently accessed data
  - Use connection pooling

## Security Guidelines

- **Never commit secrets** (use .env files)
- **Validate all inputs** (use Zod)
- **Sanitize user data** before display
- **Use prepared statements** (Supabase handles this)
- **Implement rate limiting**
- **Use HTTPS in production**
- **Enable RLS policies** in Supabase

## Questions?

If you have questions or need help:
- Check the implementation plan in `.claude/plans/`
- Review existing code for examples
- Open an issue for discussion

## License

By contributing, you agree that your contributions will be licensed under the same license as the project.

Thank you for contributing! 🚀
