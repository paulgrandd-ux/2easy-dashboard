# Testing & Quality Assurance Strategy

## Overview
This document outlines the comprehensive testing strategy for the 2easy Real Estate Dashboard application, including unit tests, integration tests, E2E tests, performance testing, security testing, and accessibility testing.

## Testing Philosophy

### Principles
1. **Test Pyramid**: More unit tests, fewer integration tests, minimal E2E tests
2. **Behavior-Driven**: Test user behavior and outcomes, not implementation details
3. **Confidence**: Tests should give confidence in deployments
4. **Fast Feedback**: Tests should run quickly in development
5. **Maintainable**: Tests should be easy to understand and update

### Coverage Goals
- **Unit Tests**: 80%+ code coverage
- **Integration Tests**: All API endpoints covered
- **E2E Tests**: Critical user flows covered
- **Accessibility**: WCAG 2.1 AA compliance
- **Performance**: Meet defined benchmarks

## Test Types

### 1. Unit Tests
**Purpose**: Test individual functions, components, and utilities in isolation

**Tools**:
- Frontend: Vitest + React Testing Library
- Backend: Jest + Supertest
- Mocking: Vitest Mock Functions

**What to Test**:
- Calculation functions (ROI, yield, appreciation)
- Component rendering and props
- State management (Zustand stores)
- Utility functions (formatting, validation)
- Business logic (health score calculation)

**Coverage Target**: 80%+

**Example Test Files**:
```
frontend/src/__tests__/
  ├── utils/
  │   ├── calculations.test.ts
  │   ├── formatting.test.ts
  │   └── validation.test.ts
  ├── components/
  │   ├── ValuationSection.test.tsx
  │   ├── HealthScore.test.tsx
  │   └── ExportButton.test.tsx
  ├── hooks/
  │   └── usePropertyData.test.ts
  └── store/
      └── authStore.test.ts

backend/src/__tests__/
  ├── services/
  │   ├── calculationService.test.ts
  │   ├── propertyService.test.ts
  │   └── authService.test.ts
  ├── utils/
  │   └── validators.test.ts
  └── middleware/
      ├── auth.test.ts
      └── errorHandler.test.ts
```

### 2. Integration Tests
**Purpose**: Test interactions between components and API endpoints

**Tools**:
- Backend: Jest + Supertest
- Frontend: Vitest + MSW (Mock Service Worker)

**What to Test**:
- API endpoint responses
- Database operations
- Authentication flows
- Data transformations
- Error handling

**Coverage Target**: All API endpoints

**Example Test Scenarios**:
```
- POST /api/v1/auth/signup
  ✓ Creates user with valid data
  ✓ Rejects duplicate email
  ✓ Validates password strength

- GET /api/v1/properties
  ✓ Returns user's properties only
  ✓ Requires authentication
  ✓ Returns empty array for new users

- GET /api/v1/dashboard/property/:id/full
  ✓ Returns complete property data
  ✓ Returns 404 for non-existent property
  ✓ Returns 403 for other user's property
```

### 3. End-to-End (E2E) Tests
**Purpose**: Test complete user flows from start to finish

**Tools**: Playwright

**What to Test**:
- Critical user journeys
- Cross-browser compatibility
- Mobile responsiveness
- Real user interactions

**Coverage Target**: All critical paths

**Critical User Flows**:
1. **Signup → Onboarding → Dashboard**
   - User signs up with email
   - Completes onboarding wizard
   - Views dashboard with property

2. **Login → View Property → Export Report**
   - User logs in
   - Navigates to property detail
   - Exports PDF report

3. **Portfolio Management**
   - User views portfolio
   - Filters by property type
   - Sorts by value
   - Clicks property to view details

4. **Add New Property**
   - User clicks "Add Property"
   - Fills out onboarding form
   - Submits property
   - Sees property in dashboard

5. **Notifications**
   - User opens notification center
   - Marks notification as read
   - Clicks action link
   - Navigates to property

### 4. Performance Testing
**Purpose**: Ensure application meets performance benchmarks

**Tools**:
- Lighthouse CI
- Chrome DevTools Performance
- k6 (load testing)

**Benchmarks**:
- **Page Load Time**: <2 seconds (first contentful paint)
- **Time to Interactive**: <3 seconds
- **API Response Time**: <500ms (p95)
- **Lighthouse Score**: 90+ in all categories
- **Bundle Size**: <500KB (main bundle)

**Load Testing Scenarios**:
- 100 concurrent users on dashboard
- 500 requests/minute to API
- Large portfolio (100+ properties)

### 5. Security Testing
**Purpose**: Identify and fix security vulnerabilities

**Tools**:
- npm audit
- OWASP ZAP
- Manual penetration testing

**What to Test**:
- **Authentication**: JWT token validation, session management
- **Authorization**: RLS policies, resource ownership
- **Input Validation**: XSS, SQL injection, command injection
- **CSRF Protection**: Token validation on state-changing operations
- **Rate Limiting**: Prevent brute force attacks
- **Secure Headers**: CSP, X-Frame-Options, etc.
- **Dependency Vulnerabilities**: Regular npm audit

**Security Checklist**:
- [ ] All inputs sanitized and validated
- [ ] SQL queries use parameterized statements
- [ ] User data isolated (RLS policies tested)
- [ ] Passwords hashed with bcrypt
- [ ] JWT tokens properly validated
- [ ] HTTPS enforced in production
- [ ] CORS configured correctly
- [ ] Rate limiting on auth endpoints
- [ ] No secrets in client-side code
- [ ] Error messages don't leak sensitive info

### 6. Accessibility Testing
**Purpose**: Ensure WCAG 2.1 AA compliance

**Tools**:
- axe DevTools
- WAVE
- Lighthouse Accessibility Audit
- Manual screen reader testing (NVDA/VoiceOver)

**What to Test**:
- **Keyboard Navigation**: All interactive elements accessible via keyboard
- **Focus Management**: Visible focus indicators, logical tab order
- **Screen Reader**: Proper ARIA labels, semantic HTML
- **Color Contrast**: 4.5:1 for normal text, 3:1 for large text
- **Alternative Text**: Images and icons have alt text
- **Form Labels**: All inputs properly labeled
- **Error Identification**: Clear error messages

**Accessibility Checklist**:
- [ ] All pages keyboard navigable
- [ ] Focus indicators visible
- [ ] Screen reader announces content correctly
- [ ] Color not sole indicator of information
- [ ] All interactive elements have accessible names
- [ ] Form validation errors announced
- [ ] Skip navigation link available
- [ ] Responsive at 200% zoom

## Test Implementation

### Unit Test Example

**File**: `frontend/src/utils/__tests__/calculations.test.ts`
```typescript
import { describe, it, expect } from 'vitest';
import { calculateROI, calculateRentalYield } from '../calculations';

describe('calculateROI', () => {
  it('calculates positive ROI correctly', () => {
    const result = calculateROI(100000, 120000);
    expect(result).toBe(20);
  });

  it('calculates negative ROI correctly', () => {
    const result = calculateROI(100000, 90000);
    expect(result).toBe(-10);
  });

  it('handles zero investment', () => {
    const result = calculateROI(0, 10000);
    expect(result).toBe(0);
  });
});

describe('calculateRentalYield', () => {
  it('calculates rental yield correctly', () => {
    const result = calculateRentalYield(1500, 300000);
    expect(result).toBeCloseTo(6, 1);
  });

  it('handles zero property value', () => {
    const result = calculateRentalYield(1500, 0);
    expect(result).toBe(0);
  });
});
```

### Component Test Example

**File**: `frontend/src/components/__tests__/PropertyHealthScore.test.tsx`
```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PropertyHealthScoreSection } from '../property/PropertyHealthScoreSection';

describe('PropertyHealthScoreSection', () => {
  const mockProperty = {
    id: '1',
    property_type: 'apartment',
    construction_year: 2010,
    usable_area_sqm: 75,
  };

  const mockHealthScore = {
    id: '1',
    property_id: '1',
    total_score: 78,
    age_score: 18,
    location_score: 22,
    demand_score: 16,
    appreciation_score: 15,
    size_score: 12,
    calculation_date: '2024-01-15',
  };

  it('renders health score', () => {
    render(
      <PropertyHealthScoreSection
        property={mockProperty}
        healthScore={mockHealthScore}
      />
    );

    expect(screen.getByText('78')).toBeInTheDocument();
    expect(screen.getByText('Very Good')).toBeInTheDocument();
  });

  it('displays component scores', () => {
    render(
      <PropertyHealthScoreSection
        property={mockProperty}
        healthScore={mockHealthScore}
      />
    );

    expect(screen.getByText('18/20')).toBeInTheDocument();
    expect(screen.getByText('22/25')).toBeInTheDocument();
  });

  it('shows recommendations for low scores', () => {
    const lowScore = { ...mockHealthScore, total_score: 55 };
    render(
      <PropertyHealthScoreSection
        property={mockProperty}
        healthScore={lowScore}
      />
    );

    expect(screen.getByText(/Needs Attention/i)).toBeInTheDocument();
  });
});
```

### Integration Test Example

**File**: `backend/src/__tests__/api/properties.test.ts`
```typescript
import request from 'supertest';
import app from '../../app';
import { createTestUser, getAuthToken } from '../helpers';

describe('Properties API', () => {
  let authToken: string;
  let userId: string;

  beforeAll(async () => {
    const user = await createTestUser();
    userId = user.id;
    authToken = await getAuthToken(user.email);
  });

  describe('GET /api/v1/properties', () => {
    it('returns user properties', async () => {
      const response = await request(app)
        .get('/api/v1/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('requires authentication', async () => {
      await request(app)
        .get('/api/v1/properties')
        .expect(401);
    });

    it('only returns user owned properties', async () => {
      const response = await request(app)
        .get('/api/v1/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const properties = response.body.data;
      properties.forEach(property => {
        expect(property.user_id).toBe(userId);
      });
    });
  });

  describe('POST /api/v1/properties', () => {
    it('creates property with valid data', async () => {
      const propertyData = {
        address: {
          street: '123 Test St',
          city: 'Berlin',
          postal_code: '10115',
          country: 'Germany',
        },
        property_type: 'apartment',
        bedrooms: 2,
        bathrooms: 1,
        usable_area_sqm: 75,
        construction_year: 2010,
      };

      const response = await request(app)
        .post('/api/v1/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send(propertyData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.address.street).toBe('123 Test St');
    });

    it('validates required fields', async () => {
      const invalidData = {
        address: { street: '123 Test St' }, // Missing city
      };

      const response = await request(app)
        .post('/api/v1/properties')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
  });
});
```

### E2E Test Example

**File**: `frontend/e2e/onboarding.spec.ts`
```typescript
import { test, expect } from '@playwright/test';

test.describe('Property Onboarding', () => {
  test('complete onboarding flow', async ({ page }) => {
    // Navigate to signup
    await page.goto('/signup');

    // Sign up
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'SecurePass123!');
    await page.click('button[type="submit"]');

    // Should redirect to onboarding
    await expect(page).toHaveURL(/\/onboarding/);

    // Step 1: Address
    await page.fill('input[name="street"]', '123 Main St');
    await page.fill('input[name="city"]', 'Berlin');
    await page.fill('input[name="postal_code"]', '10115');
    await page.click('button:has-text("Next")');

    // Step 2: Property Type
    await page.click('button:has-text("Apartment")');
    await page.fill('input[name="bedrooms"]', '2');
    await page.fill('input[name="bathrooms"]', '1');
    await page.click('button:has-text("Next")');

    // Step 3: Size & Year
    await page.fill('input[name="usable_area_sqm"]', '75');
    await page.fill('input[name="construction_year"]', '2010');
    await page.click('button:has-text("Next")');

    // Step 4: Submit
    await page.click('button:has-text("Complete")');

    // Should redirect to dashboard
    await expect(page).toHaveURL(/\/dashboard/);

    // Should see property in dashboard
    await expect(page.locator('text=123 Main St')).toBeVisible();
  });

  test('validates required fields', async ({ page }) => {
    await page.goto('/onboarding');

    // Try to proceed without filling required fields
    await page.click('button:has-text("Next")');

    // Should show validation errors
    await expect(page.locator('text=required')).toBeVisible();
  });
});
```

## Test Running

### Local Development
```bash
# Frontend unit tests
cd frontend
npm run test              # Run all tests
npm run test:watch        # Watch mode
npm run test:coverage     # With coverage

# Backend unit tests
cd backend
npm run test              # Run all tests
npm run test:watch        # Watch mode
npm run test:coverage     # With coverage

# E2E tests
cd frontend
npm run test:e2e          # Headless mode
npm run test:e2e:ui       # UI mode for debugging

# All tests
npm run test:all          # Run all tests (root)
```

### CI/CD Pipeline
```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Run linter
        run: npm run lint

      - name: Run type check
        run: npm run type-check

      - name: Run unit tests
        run: npm run test:coverage

      - name: Run integration tests
        run: npm run test:integration

      - name: Run E2E tests
        run: npm run test:e2e

      - name: Upload coverage
        uses: codecov/codecov-action@v3

      - name: Run Lighthouse CI
        run: npm run lighthouse
```

## Quality Gates

### Pre-Commit
- ESLint passes
- TypeScript type check passes
- Prettier formatting check

### Pre-Push
- All unit tests pass
- Code coverage > 80%

### PR Merge Requirements
- All tests pass (unit, integration, E2E)
- Code coverage maintained or improved
- No TypeScript errors
- No ESLint warnings
- Lighthouse scores > 90
- Accessibility audit passes
- Security scan passes (npm audit)

### Production Deployment
- All quality gates passed
- Manual QA sign-off
- Performance benchmarks met
- Security review completed

## Test Data Management

### Test Database
- Use separate test database
- Reset before each test suite
- Seed with known test data
- Clean up after tests

### Mock Data
- Consistent test fixtures
- Realistic data values
- Edge cases covered
- Easy to understand

### Test Users
```typescript
// Test user fixtures
export const testUsers = {
  standard: {
    email: 'test@example.com',
    password: 'TestPass123!',
  },
  premium: {
    email: 'premium@example.com',
    password: 'Premium123!',
  },
  noProperties: {
    email: 'empty@example.com',
    password: 'Empty123!',
  },
};
```

## Continuous Improvement

### Metrics to Track
- Test execution time
- Test flakiness rate
- Code coverage trend
- Bug escape rate
- Time to fix bugs found in production

### Review Schedule
- Weekly: Review failed tests
- Monthly: Update test strategy
- Quarterly: Audit test coverage
- Annually: Major test infrastructure review

## Known Issues & Technical Debt

### Current Gaps
- [ ] Backend unit test coverage at 65% (target: 80%)
- [ ] No E2E tests for mobile viewport
- [ ] Performance tests not automated
- [ ] No visual regression testing
- [ ] Limited error boundary testing

### Planned Improvements
- [ ] Add visual regression tests (Percy/Chromatic)
- [ ] Implement mutation testing (Stryker)
- [ ] Add contract testing for API (Pact)
- [ ] Automated accessibility testing in CI
- [ ] Load testing integrated in CI

## Resources

### Documentation
- [Vitest Docs](https://vitest.dev)
- [React Testing Library](https://testing-library.com/react)
- [Playwright Docs](https://playwright.dev)
- [Jest Docs](https://jestjs.io)

### Best Practices
- [Testing Library Principles](https://testing-library.com/docs/guiding-principles)
- [Kent C. Dodds - Testing Blog](https://kentcdodds.com/blog)
- [Martin Fowler - Testing](https://martinfowler.com/testing)

### Tools
- [axe DevTools](https://www.deque.com/axe/devtools/)
- [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci)
- [npm audit](https://docs.npmjs.com/cli/v8/commands/npm-audit)

## Conclusion

This testing strategy provides comprehensive coverage across all aspects of the application:

✅ **Unit Tests**: 80%+ coverage for functions and components
✅ **Integration Tests**: All API endpoints tested
✅ **E2E Tests**: Critical user flows covered
✅ **Performance**: Lighthouse benchmarks defined
✅ **Security**: Vulnerability scanning and manual testing
✅ **Accessibility**: WCAG 2.1 AA compliance testing

Following this strategy ensures high quality, reliable deployments, and confident releases to production.
