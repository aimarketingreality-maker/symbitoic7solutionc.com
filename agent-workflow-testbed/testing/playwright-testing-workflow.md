# Playwright Testing and Visual Validation Workflow

## Overview

This comprehensive testing workflow ensures that every feature is fully tested, visually validated, and meets quality standards before deployment. Playwright serves as the primary testing framework for end-to-end testing with visual validation capabilities.

## Testing Strategy

### 1. Testing Pyramid

```
    ┌─────────────────────┐
    │   E2E Tests         │  ← Playwright (20% of tests)
    │   (Critical Paths)  │
    └─────────────────────┘
         ┌─────────────────────┐
         │   Integration       │  ← API/Service Tests (30% of tests)
         │   Tests             │
         └─────────────────────┘
              ┌─────────────────────┐
              │   Unit Tests        │  ← Jest/Vitest (50% of tests)
              │   (Functions/Comps) │
              └─────────────────────┘
```

### 2. Test Categories

#### End-to-End Tests (Playwright)
- **User Journey Tests**: Complete user workflows
- **Visual Regression Tests**: Screenshot comparison testing
- **Cross-Browser Tests**: Chrome, Firefox, Safari, Edge
- **Mobile Tests**: Responsive design validation
- **Accessibility Tests**: a11y compliance validation

#### Integration Tests
- **API Tests**: Endpoint validation and contract testing
- **Service Tests**: Integration between microservices
- **Database Tests**: Data layer validation
- **Third-Party Tests**: Integration with external services

#### Unit Tests
- **Function Tests**: Pure function validation
- **Component Tests**: React component testing
- **Utility Tests**: Helper function testing
- **Hook Tests**: Custom React hook testing

## Playwright Configuration

### 1. Project Setup

#### Installation
```bash
npm install --save-dev @playwright/test
npm install --save-dev @playwright/expect
npm install --save-dev @playwright/test-expect
```

#### Playwright Configuration (playwright.config.ts)
```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html'],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['list']
  ],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10 * 1000,
    navigationTimeout: 30 * 1000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
  ],
  webServer: {
    command: 'npm run start',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

### 2. Test Structure

#### Directory Structure
```
tests/
├── e2e/
│   ├── fixtures/
│   │   ├── users.json
│   │   ├── workflows.json
│   │   └── integrations.json
│   ├── pages/
│   │   ├── auth-page.ts
│   │   ├── dashboard-page.ts
│   │   ├── workflow-builder-page.ts
│   │   └── settings-page.ts
│   ├── specs/
│   │   ├── authentication/
│   │   ├── workflow-creation/
│   │   ├── integrations/
│   │   └── dashboard/
│   └── utils/
│       ├── test-helpers.ts
│       ├── data-generators.ts
│       └── visual-helpers.ts
├── visual/
│   ├── screenshots/
│   │   ├── baseline/
│   │   ├── actual/
│   │   └── diff/
│   └── comparison-data.json
└── performance/
    ├── lighthouse-results/
    └── performance-metrics.json
```

## Feature Testing Templates

### 1. Authentication Feature Tests

#### Test Spec: authentication.spec.ts
```typescript
import { test, expect } from '@playwright/test';
import { AuthPage } from '../pages/auth-page';
import { generateTestUser } from '../utils/data-generators';

test.describe('Authentication Feature', () => {
  let authPage: AuthPage;

  test.beforeEach(async ({ page }) => {
    authPage = new AuthPage(page);
  });

  test('user can register with email and password', async ({ page }) => {
    const testUser = generateTestUser();

    await page.goto('/signup');
    await authPage.signup(testUser.email, testUser.password);

    // Verify successful registration
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('[data-testid="user-welcome"]')).toBeVisible();

    // Take screenshot for visual validation
    await expect(page).toHaveScreenshot('signup-success.png');
  });

  test('user can login with valid credentials', async ({ page }) => {
    const testUser = generateTestUser();

    // First register the user
    await page.goto('/signup');
    await authPage.signup(testUser.email, testUser.password);

    // Logout
    await page.locator('[data-testid="logout-button"]').click();

    // Login with same credentials
    await page.goto('/login');
    await authPage.login(testUser.email, testUser.password);

    // Verify successful login
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('[data-testid="user-welcome"]')).toContainText(testUser.email);

    // Visual validation
    await expect(page).toHaveScreenshot('login-success.png');
  });

  test('login fails with invalid credentials', async ({ page }) => {
    await page.goto('/login');
    await authPage.login('invalid@example.com', 'wrongpassword');

    // Verify error message
    await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="error-message"]')).toContainText('Invalid credentials');

    // Visual validation of error state
    await expect(page).toHaveScreenshot('login-error.png');
  });

  test('password reset flow works correctly', async ({ page }) => {
    const testUser = generateTestUser();

    await page.goto('/forgot-password');
    await authPage.requestPasswordReset(testUser.email);

    // Verify success message
    await expect(page.locator('[data-testid="success-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="success-message"]')).toContainText('Password reset email sent');

    // Visual validation
    await expect(page).toHaveScreenshot('password-reset-request.png');
  });

  test('social login with Google works', async ({ page }) => {
    await page.goto('/login');

    // Mock Google OAuth for testing
    await page.route('**/accounts.google.com/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          email: 'test@example.com',
          name: 'Test User',
          picture: 'https://example.com/avatar.jpg'
        })
      });
    });

    await page.click('[data-testid="google-login-button"]');

    // Verify successful login
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('[data-testid="user-welcome"]')).toContainText('Test User');

    // Visual validation
    await expect(page).toHaveScreenshot('google-login-success.png');
  });
});
```

#### Page Object: auth-page.ts
```typescript
import { Page, Locator } from '@playwright/test';

export class AuthPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly submitButton: Locator;
  readonly googleLoginButton: Locator;
  readonly errorMessage: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator('[data-testid="email-input"]');
    this.passwordInput = page.locator('[data-testid="password-input"]');
    this.confirmPasswordInput = page.locator('[data-testid="confirm-password-input"]');
    this.submitButton = page.locator('[data-testid="submit-button"]');
    this.googleLoginButton = page.locator('[data-testid="google-login-button"]');
    this.errorMessage = page.locator('[data-testid="error-message"]');
    this.successMessage = page.locator('[data-testid="success-message"]');
  }

  async signup(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.confirmPasswordInput.fill(password);
    await this.submitButton.click();
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async requestPasswordReset(email: string) {
    await this.emailInput.fill(email);
    await this.submitButton.click();
  }
}
```

### 2. Workflow Builder Feature Tests

#### Test Spec: workflow-builder.spec.ts
```typescript
import { test, expect } from '@playwright/test';
import { WorkflowBuilderPage } from '../pages/workflow-builder-page';
import { generateTestUser, generateWorkflowDescription } from '../utils/data-generators';

test.describe('Workflow Builder Feature', () => {
  let workflowBuilder: WorkflowBuilderPage;

  test.use({ storageState: 'tests/e2e/fixtures/authenticated-user.json' });

  test.beforeEach(async ({ page }) => {
    workflowBuilder = new WorkflowBuilderPage(page);
  });

  test('user can create workflow from natural language', async ({ page }) => {
    const workflowDescription = generateWorkflowDescription();

    await page.goto('/workflows/create');
    await workflowBuilder.createWorkflowFromNaturalLanguage(workflowDescription);

    // Verify workflow was created
    await expect(page.locator('[data-testid="workflow-preview"]')).toBeVisible();
    await expect(page.locator('[data-testid="workflow-steps"]')).toHaveCount(/^[1-9]\d*$/);

    // Visual validation of workflow creation
    await expect(page.locator('[data-testid="workflow-builder"]')).toHaveScreenshot('workflow-created.png');

    // Verify individual workflow steps
    const steps = await page.locator('[data-testid="workflow-step"]').all();
    expect(steps.length).toBeGreaterThan(0);

    for (let i = 0; i < steps.length; i++) {
      await expect(steps[i]).toBeVisible();
      await expect(steps[i]).toHaveScreenshot(`workflow-step-${i + 1}.png`);
    }
  });

  test('user can edit generated workflow', async ({ page }) => {
    const workflowDescription = generateWorkflowDescription();

    await page.goto('/workflows/create');
    await workflowBuilder.createWorkflowFromNaturalLanguage(workflowDescription);

    // Edit first workflow step
    await page.locator('[data-testid="workflow-step"]').first().click();
    await page.locator('[data-testid="edit-step-button"]').click();

    // Modify step description
    const newDescription = 'Updated step description';
    await page.locator('[data-testid="step-description"]').fill(newDescription);
    await page.locator('[data-testid="save-step-button"]').click();

    // Verify changes were saved
    await expect(page.locator('[data-testid="step-description"]')).toContainText(newDescription);

    // Visual validation of edited workflow
    await expect(page.locator('[data-testid="workflow-builder"]')).toHaveScreenshot('workflow-edited.png');
  });

  test('workflow can be saved and activated', async ({ page }) => {
    const workflowDescription = generateWorkflowDescription();

    await page.goto('/workflows/create');
    await workflowBuilder.createWorkflowFromNaturalLanguage(workflowDescription);

    // Save workflow
    await page.locator('[data-testid="save-workflow-button"]').click();
    await page.locator('[data-testid="workflow-name-input"]').fill('Test Workflow');
    await page.locator('[data-testid="confirm-save-button"]').click();

    // Verify workflow was saved
    await expect(page.locator('[data-testid="success-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="success-message"]')).toContainText('Workflow saved successfully');

    // Activate workflow
    await page.locator('[data-testid="activate-workflow-button"]').click();
    await page.locator('[data-testid="confirm-activate-button"]').click();

    // Verify workflow is active
    await expect(page.locator('[data-testid="workflow-status"]')).toContainText('Active');

    // Visual validation of active workflow
    await expect(page.locator('[data-testid="workflow-details"]')).toHaveScreenshot('workflow-active.png');
  });

  test('workflow execution works correctly', async ({ page }) => {
    // Create and activate workflow first
    const workflowDescription = 'Send an email notification when a new form is submitted';

    await page.goto('/workflows/create');
    await workflowBuilder.createWorkflowFromNaturalLanguage(workflowDescription);
    await workflowBuilder.saveWorkflow('Test Notification Workflow');
    await workflowBuilder.activateWorkflow();

    // Go to workflow execution
    await page.goto('/workflows/test-notification-workflow/execute');

    // Trigger workflow execution
    await page.locator('[data-testid="execute-workflow-button"]').click();

    // Wait for execution to complete
    await expect(page.locator('[data-testid="execution-status"]')).toContainText('Completed', { timeout: 30000 });

    // Verify execution details
    await expect(page.locator('[data-testid="execution-logs"]')).toBeVisible();
    await expect(page.locator('[data-testid="execution-result"]')).toContainText('Email sent successfully');

    // Visual validation of execution result
    await expect(page.locator('[data-testid="execution-result"]')).toHaveScreenshot('workflow-execution-success.png');
  });
});
```

### 3. Dashboard Feature Tests

#### Test Spec: dashboard.spec.ts
```typescript
import { test, expect } from '@playwright/test';
import { DashboardPage } from '../pages/dashboard-page';

test.describe('Dashboard Feature', () => {
  let dashboard: DashboardPage;

  test.use({ storageState: 'tests/e2e/fixtures/authenticated-user.json' });

  test.beforeEach(async ({ page }) => {
    dashboard = new DashboardPage(page);
  });

  test('dashboard displays user workflows', async ({ page }) => {
    await page.goto('/dashboard');

    // Verify dashboard loads
    await expect(page.locator('[data-testid="dashboard-container"]')).toBeVisible();

    // Verify workflow list is displayed
    await expect(page.locator('[data-testid="workflow-list"]')).toBeVisible();

    // Check if workflows are displayed (if any exist)
    const workflowCards = await page.locator('[data-testid="workflow-card"]').all();

    if (workflowCards.length > 0) {
      // Visual validation of dashboard with workflows
      await expect(page.locator('[data-testid="dashboard-content"]')).toHaveScreenshot('dashboard-with-workflows.png');
    } else {
      // Visual validation of empty dashboard
      await expect(page.locator('[data-testid="empty-dashboard"]')).toBeVisible();
      await expect(page.locator('[data-testid="empty-dashboard"]')).toHaveScreenshot('empty-dashboard.png');
    }
  });

  test('dashboard displays analytics data', async ({ page }) => {
    await page.goto('/dashboard');

    // Click on analytics tab
    await page.locator('[data-testid="analytics-tab"]').click();

    // Verify analytics sections are displayed
    await expect(page.locator('[data-testid="executions-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="time-saved-metric"]')).toBeVisible();
    await expect(page.locator('[data-testid="success-rate-metric"]')).toBeVisible();

    // Visual validation of analytics dashboard
    await expect(page.locator('[data-testid="analytics-dashboard"]')).toHaveScreenshot('analytics-dashboard.png');
  });

  test('dashboard updates in real-time', async ({ page }) => {
    await page.goto('/dashboard');

    // Get initial workflow count
    const initialCount = await page.locator('[data-testid="workflow-count"]').textContent();

    // Create a new workflow in a separate context (simulate real-time update)
    const newPage = await browser.newPage();
    await newPage.goto('/workflows/create');
    // ... create workflow logic

    // Verify dashboard updates
    await expect(page.locator('[data-testid="workflow-count"]')).toHaveText(/^[1-9]\d*$/, { timeout: 10000 });

    await newPage.close();
  });
});
```

## Visual Regression Testing

### 1. Screenshot Comparison Strategy

#### Visual Test Configuration
```typescript
// visual.config.ts
export const visualConfig = {
  // Threshold for pixel differences (0-1)
  threshold: 0.2,

  // Animation handling
  animations: 'disabled',

  // Viewport sizes for responsive testing
  viewports: [
    { width: 1280, height: 720, name: 'desktop' },
    { width: 768, height: 1024, name: 'tablet' },
    { width: 375, height: 667, name: 'mobile' }
  ],

  // Colors to ignore during comparison
  ignoreColors: false,

  // Areas to ignore during comparison
  ignoreAreas: [
    '[data-testid="dynamic-content"]',
    '[data-testid="timestamp"]',
    '[data-testid="user-avatar"]'
  ]
};
```

#### Visual Test Helper
```typescript
// utils/visual-helpers.ts
import { Page, Locator } from '@playwright/test';

export class VisualHelper {
  constructor(private page: Page) {}

  async takeComponentScreenshot(component: Locator, name: string, options?: any) {
    await component.scrollIntoViewIfNeeded();
    await expect(component).toHaveScreenshot(name, {
      animations: 'disabled',
      caret: 'hide',
      clip: await component.boundingBox(),
      ...options
    });
  }

  async takeFullPageScreenshot(name: string, options?: any) {
    await this.page.evaluate(() => {
      // Hide dynamic elements
      const dynamicElements = document.querySelectorAll('[data-testid="dynamic-content"]');
      dynamicElements.forEach(el => (el as HTMLElement).style.display = 'none');
    });

    await expect(this.page).toHaveScreenshot(name, {
      fullPage: true,
      animations: 'disabled',
      ...options
    });

    // Restore dynamic elements
    await this.page.evaluate(() => {
      const dynamicElements = document.querySelectorAll('[data-testid="dynamic-content"]');
      dynamicElements.forEach(el => (el as HTMLElement).style.display = '');
    });
  }

  async compareWithBaseline(screenshotName: string) {
    await expect(this.page).toHaveScreenshot(screenshotName, {
      threshold: 0.2,
      maxDiffPixels: 100,
      animationHandling: 'disabled'
    });
  }
}
```

### 2. Cross-Browser Visual Testing

#### Cross-Browser Test Template
```typescript
// tests/visual/cross-browser.spec.ts
import { test, devices } from '@playwright/test';

const devicesToTest = [
  devices['Desktop Chrome'],
  devices['Desktop Firefox'],
  devices['Desktop Safari'],
  devices['iPhone 12'],
  devices['Pixel 5']
];

for (const device of devicesToTest) {
  test.describe(`Visual tests on ${device.name}`, () => {
    test.use({ ...device });

    test('workflow builder looks consistent across browsers', async ({ page }) => {
      await page.goto('/workflows/create');

      // Wait for page to fully load
      await page.waitForLoadState('networkidle');

      // Take full page screenshot
      await expect(page).toHaveScreenshot(`workflow-builder-${device.name.replace(/\s+/g, '-').toLowerCase()}.png`);
    });

    test('dashboard renders correctly across browsers', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot(`dashboard-${device.name.replace(/\s+/g, '-').toLowerCase()}.png`);
    });
  });
}
```

## Performance Testing with Playwright

### 1. Performance Metrics Collection

#### Performance Test Helper
```typescript
// utils/performance-helpers.ts
import { Page } from '@playwright/test';

export interface PerformanceMetrics {
  fcp: number; // First Contentful Paint
  lcp: number; // Largest Contentful Paint
    fid: number; // First Input Delay
  cls: number; // Cumulative Layout Shift
  ttfb: number; // Time to First Byte
}

export class PerformanceHelper {
  constructor(private page: Page) {}

  async collectMetrics(): Promise<PerformanceMetrics> {
    const metrics = await this.page.evaluate(() => {
      return new Promise<PerformanceMetrics>((resolve) => {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const metrics: Partial<PerformanceMetrics> = {};

          entries.forEach((entry) => {
            if (entry.name === 'first-contentful-paint') {
              metrics.fcp = entry.startTime;
            }
            if (entry.name === 'largest-contentful-paint') {
              metrics.lcp = entry.startTime;
            }
            if (entry.name === 'first-input-delay') {
              metrics.fid = entry.processingStart - entry.startTime;
            }
            if (entry.name === 'cumulative-layout-shift') {
              metrics.cls = (entry as any).value;
            }
          });

          // Get navigation timing
          const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
          metrics.ttfb = navigation.responseStart - navigation.requestStart;

          resolve(metrics as PerformanceMetrics);
        });

        observer.observe({ entryTypes: ['paint', 'largest-contentful-paint', 'first-input', 'layout-shift', 'navigation'] });
      });
    });

    return metrics;
  }

  async assertPerformanceThresholds(metrics: PerformanceMetrics) {
    expect(metrics.fcp).toBeLessThan(1500); // 1.5s
    expect(metrics.lcp).toBeLessThan(2500); // 2.5s
    expect(metrics.fid).toBeLessThan(100); // 100ms
    expect(metrics.cls).toBeLessThan(0.1); // 0.1
    expect(metrics.ttfb).toBeLessThan(600); // 600ms
  }
}
```

#### Performance Test Example
```typescript
// tests/performance/dashboard-performance.spec.ts
import { test, expect } from '@playwright/test';
import { PerformanceHelper } from '../../utils/performance-helpers';

test.describe('Dashboard Performance Tests', () => {
  test('dashboard loads within performance thresholds', async ({ page }) => {
    const perfHelper = new PerformanceHelper(page);

    // Navigate to dashboard
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    // Collect performance metrics
    const metrics = await perfHelper.collectMetrics();

    // Assert performance thresholds
    await perfHelper.assertPerformanceThresholds(metrics);

    // Log metrics for reporting
    console.log('Dashboard Performance Metrics:', metrics);
  });

  test('workflow builder performs well under load', async ({ page }) => {
    const perfHelper = new PerformanceHelper(page);

    // Navigate to workflow builder
    await page.goto('/workflows/create');
    await page.waitForLoadState('networkidle');

    // Simulate user interaction
    await page.fill('[data-testid="workflow-input"]', 'Create a workflow that sends email notifications');
    await page.click('[data-testid="generate-button"]');

    // Wait for AI response
    await page.waitForSelector('[data-testid="workflow-preview"]', { timeout: 10000 });

    // Collect metrics after interaction
    const metrics = await perfHelper.collectMetrics();

    // Assert thresholds
    await perfHelper.assertPerformanceThresholds(metrics);

    // Additional performance assertion for AI response time
    const responseTime = await page.locator('[data-testid="ai-response-time"]').textContent();
    const responseTimeMs = parseInt(responseTime?.match(/\d+/)?.[0] || '0');
    expect(responseTimeMs).toBeLessThan(5000); // 5 seconds for AI response
  });
});
```

## Accessibility Testing

### 1. Automated Accessibility Tests

#### Accessibility Test Helper
```typescript
// utils/accessibility-helpers.ts
import { Page } from '@playwright/test';
import { injectAxe, checkA11y } from 'axe-playwright';

export class AccessibilityHelper {
  constructor(private page: Page) {}

  async checkAccessibility(context?: string, options?: any) {
    await injectAxe(this.page);
    await checkA11y(this.page, context, {
      detailedReport: true,
      detailedReportOptions: { html: true },
      includedImpacts: ['minor', 'moderate', 'serious', 'critical'],
      ...options
    });
  }

  async checkKeyboardNavigation() {
    // Test tab navigation
    await this.page.keyboard.press('Tab');
    const focusedElement = await this.page.locator(':focus');
    await expect(focusedElement).toBeVisible();

    // Test enter key on buttons
    await this.page.keyboard.press('Enter');

    // Test escape key
    await this.page.keyboard.press('Escape');
  }

  async checkScreenReaderSupport() {
    // Check for ARIA labels
    const elementsWithoutAria = await this.page.locator('button:not([aria-label]), input:not([aria-label]):not([placeholder])').all();
    expect(elementsWithoutAria.length).toBe(0);

    // Check for proper heading structure
    const headings = await this.page.locator('h1, h2, h3, h4, h5, h6').all();
    expect(headings.length).toBeGreaterThan(0);

    // Check for alt text on images
    const imagesWithoutAlt = await this.page.locator('img:not([alt])').all();
    expect(imagesWithoutAlt.length).toBe(0);
  }
}
```

#### Accessibility Test Example
```typescript
// tests/accessibility/dashboard-accessibility.spec.ts
import { test, expect } from '@playwright/test';
import { AccessibilityHelper } from '../../utils/accessibility-helpers';

test.describe('Dashboard Accessibility Tests', () => {
  let a11yHelper: AccessibilityHelper;

  test.beforeEach(async ({ page }) => {
    a11yHelper = new AccessibilityHelper(page);
    await page.goto('/dashboard');
  });

  test('dashboard meets WCAG 2.1 AA standards', async ({ page }) => {
    await a11yHelper.checkAccessibility();
  });

  test('dashboard supports keyboard navigation', async ({ page }) => {
    await a11yHelper.checkKeyboardNavigation();
  });

  test('dashboard supports screen readers', async ({ page }) => {
    await a11yHelper.checkScreenReaderSupport();
  });

  test('workflow builder is accessible', async ({ page }) => {
    await page.goto('/workflows/create');
    await a11yHelper.checkAccessibility();

    // Check form accessibility
    await a11yHelper.checkAccessibility('[data-testid="workflow-form"]');
  });
});
```

## Test Data Management

### 1. Test Data Generators

#### Data Generator Utilities
```typescript
// utils/data-generators.ts
export function generateTestUser() {
  const timestamp = Date.now();
  return {
    email: `testuser${timestamp}@example.com`,
    password: 'TestPassword123!',
    name: `Test User ${timestamp}`,
    company: `Test Company ${timestamp}`
  };
}

export function generateWorkflowDescription() {
  const workflows = [
    'Send an email notification when a new user signs up',
    'Create a Trello card when a new form is submitted',
    'Schedule a meeting when a high-priority email is received',
    'Add a row to Google Sheets when a payment is received',
    'Send a Slack message when a task is completed in Asana'
  ];

  return workflows[Math.floor(Math.random() * workflows.length)];
}

export function generateTestWorkflow() {
  return {
    name: `Test Workflow ${Date.now()}`,
    description: generateWorkflowDescription(),
    steps: [
      {
        id: '1',
        type: 'trigger',
        name: 'Form Submission',
        description: 'When a new form is submitted'
      },
      {
        id: '2',
        type: 'action',
        name: 'Send Email',
        description: 'Send notification email to admin'
      }
    ]
  };
}
```

### 2. Test Fixtures

#### Authentication Fixture
```typescript
// fixtures/auth-fixtures.ts
import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  authenticatedPage: async ({ page }, use) => {
    // Perform authentication
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'test@example.com');
    await page.fill('[data-testid="password-input"]', 'TestPassword123!');
    await page.click('[data-testid="submit-button"]');

    // Wait for successful login
    await expect(page).toHaveURL('/dashboard');

    // Save authentication state
    await page.context().storageState({ path: 'tests/e2e/fixtures/authenticated-user.json' });

    await use(page);
  }
});
```

## CI/CD Integration

### 1. GitHub Actions Configuration

#### Playwright CI Workflow
```yaml
# .github/workflows/playwright.yml
name: Playwright Tests
on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]
  schedule:
    - cron: '0 2 * * *' # Run daily at 2 AM

jobs:
  test:
    timeout-minutes: 60
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v3

    - uses: actions/setup-node@v3
      with:
        node-version: 18

    - name: Install dependencies
      run: npm ci

    - name: Install Playwright Browsers
      run: npx playwright install --with-deps

    - name: Build application
      run: npm run build

    - name: Run Playwright tests
      run: npx playwright test

    - uses: actions/upload-artifact@v3
      if: always()
      with:
        name: playwright-report
        path: playwright-report/
        retention-days: 30

    - uses: actions/upload-artifact@v3
      if: failure()
      with:
        name: playwright-screenshots
        path: test-results/
        retention-days: 7

    - uses: actions/upload-artifact@v3
      if: failure()
      with:
        name: playwright-trace
        path: test-results/
        retention-days: 7

  visual-regression:
    timeout-minutes: 30
    runs-on: ubuntu-latest
    if: github.event_name == 'pull_request'

    steps:
    - uses: actions/checkout@v3
      with:
        fetch-depth: 0

    - uses: actions/setup-node@v3
      with:
        node-version: 18

    - name: Install dependencies
      run: npm ci

    - name: Install Playwright Browsers
      run: npx playwright install --with-deps

    - name: Build application
      run: npm run build

    - name: Run visual regression tests
      run: npx playwright test --grep "visual"

    - name: Upload visual diff reports
      uses: actions/upload-artifact@v3
      if: failure()
      with:
        name: visual-diff
        path: tests/visual/diff/
        retention-days: 7
```

## Test Reporting and Analysis

### 1. Test Report Configuration

#### Custom Reporter
```typescript
// reporters/custom-reporter.ts
import { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import * as fs from 'fs';
import * as path from 'path';

class CustomReporter implements Reporter {
  private results: TestResult[] = [];
  private startTime: number = Date.now();

  onTestEnd(test: TestCase, result: TestResult) {
    this.results.push(result);
  }

  onEnd(result: FullResult) {
    const endTime = Date.now();
    const duration = endTime - this.startTime;

    const report = {
      summary: {
        total: this.results.length,
        passed: this.results.filter(r => r.status === 'passed').length,
        failed: this.results.filter(r => r.status === 'failed').length,
        skipped: this.results.filter(r => r.status === 'skipped').length,
        duration: duration
      },
      failedTests: this.results.filter(r => r.status === 'failed').map(r => ({
        title: r.title,
        error: r.error?.message,
        attachments: r.attachments
      })),
      passedTests: this.results.filter(r => r.status === 'passed').map(r => ({
        title: r.title,
        duration: r.duration
      }))
    };

    // Write report to file
    fs.writeFileSync(
      path.join(process.cwd(), 'test-results', 'custom-report.json'),
      JSON.stringify(report, null, 2)
    );

    // Generate HTML report
    this.generateHTMLReport(report);
  }

  private generateHTMLReport(report: any) {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Test Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .summary { background: #f5f5f5; padding: 20px; border-radius: 5px; }
          .passed { color: green; }
          .failed { color: red; }
          .test-case { margin: 10px 0; padding: 10px; border-left: 4px solid #ccc; }
          .passed-test { border-left-color: green; }
          .failed-test { border-left-color: red; }
        </style>
      </head>
      <body>
        <h1>Test Execution Report</h1>
        <div class="summary">
          <h2>Summary</h2>
          <p>Total: ${report.summary.total}</p>
          <p class="passed">Passed: ${report.summary.passed}</p>
          <p class="failed">Failed: ${report.summary.failed}</p>
          <p>Skipped: ${report.summary.skipped}</p>
          <p>Duration: ${report.summary.duration}ms</p>
        </div>

        <h2>Failed Tests</h2>
        ${report.failedTests.map((test: any) => `
          <div class="test-case failed-test">
            <h3>${test.title}</h3>
            <p><strong>Error:</strong> ${test.error}</p>
          </div>
        `).join('')}

        <h2>Passed Tests</h2>
        ${report.passedTests.map((test: any) => `
          <div class="test-case passed-test">
            <h3>${test.title}</h3>
            <p><strong>Duration:</strong> ${test.duration}ms</p>
          </div>
        `).join('')}
      </body>
      </html>
    `;

    fs.writeFileSync(
      path.join(process.cwd(), 'test-results', 'report.html'),
      html
    );
  }
}

export default CustomReporter;
```

This comprehensive Playwright testing workflow ensures that every feature is thoroughly tested with visual validation, performance monitoring, and accessibility compliance before being deployed to production.