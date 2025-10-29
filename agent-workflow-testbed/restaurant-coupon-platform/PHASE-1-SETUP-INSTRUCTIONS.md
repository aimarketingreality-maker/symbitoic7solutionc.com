# Phase 1 Setup Instructions

## 🛠️ **Day 1-2: Development Environment Setup**

### **Step 1: Create the Project**

First, let's create your Next.js project with all the necessary dependencies:

```bash
# Open your terminal and run:
npx create-next-app@latest restaurant-coupon-platform --typescript --tailwind --eslint --app

# Navigate into the project:
cd restaurant-coupon-platform

# Install all required dependencies:
npm install @supabase/supabase-js
npm install next-auth
npm install stripe
npm install @stripe/stripe-js
npm install lucide-react
npm install zod
npm install @hookform/resolvers
npm install react-hook-form
npm install micro
npm install @types/micro

# Install development dependencies:
npm install -D @types/react @types/react-dom
npm install -D eslint
npm install -D prettier
npm install -D jest
npm install -D jest-environment-jsdom
npm install -D @testing-library/react
npm install -D @testing-library/jest-dom
npm install -D @testing-library/user-event
npm install -D playwright
npm install -D @playwright/test
```

### **Step 2: Environment Configuration**

Create a `.env.local` file in your project root:

```bash
# Create the file:
touch .env.local
```

Add these environment variables to `.env.local`:

```env
# Google OAuth (get these from Google Cloud Console)
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate_random_secret_here

# Supabase (get these from supabase.com)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Stripe (get these from stripe.com)
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

### **Step 3: Generate NextAuth Secret**

Run this command to generate a secure secret:

```bash
openssl rand -base64 32
```

Copy the output and paste it as your `NEXTAUTH_SECRET` value.

### **Step 4: Update Tailwind Configuration**

Open `tailwind.config.ts` and replace the content with:

```typescript
import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        secondary: {
          50: '#fef3c7',
          100: '#fde68a',
          200: '#fcd34d',
          300: '#fbbf24',
          400: '#f59e0b',
          500: '#d97706',
          600: '#b45309',
          700: '#92400e',
          800: '#78350f',
          900: '#451a03',
        },
        success: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
        },
        error: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
```

### **Step 5: Update Global Styles**

Open `styles/globals.css` and replace with:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Custom base styles */
@layer base {
  html {
    scroll-behavior: smooth;
  }

  body {
    @apply text-gray-900 bg-gray-50;
  }
}

/* Custom component styles */
@layer components {
  .btn {
    @apply inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2;
  }

  .btn-primary {
    @apply bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500;
  }

  .btn-secondary {
    @apply bg-secondary-600 text-white hover:bg-secondary-700 focus:ring-secondary-500;
  }

  .btn-outline {
    @apply bg-transparent border-primary-600 text-primary-600 hover:bg-primary-50 focus:ring-primary-500;
  }

  .input {
    @apply block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm;
  }

  .card {
    @apply bg-white overflow-hidden shadow sm:rounded-lg;
  }

  .loading-spinner {
    @apply animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600;
  }
}

/* Custom utilities */
@layer utilities {
  .text-balance {
    text-wrap: balance;
  }
}
```

### **Step 6: Create Project Structure**

Create these directories and files:

```bash
# Create directory structure
mkdir -p lib components pages/api hooks types utils public/images

# Create core utility files
touch lib/supabase.ts
touch lib/stripe.ts
touch lib/types.ts
touch lib/validations.ts

# Create component directories
mkdir -p components/ui components/auth components/forms components/dashboard

# Create basic components
touch components/ui/Button.tsx
touch components/ui/Input.tsx
touch components/ui/Card.tsx
touch components/ui/LoadingSpinner.tsx

# Create auth components
touch components/auth/GoogleSignInButton.tsx
touch components/auth/AuthProvider.tsx

# Create form components
touch components/forms/SignupForm.tsx
touch components/forms/PlanCard.tsx

# Create hooks
touch hooks/use-auth.ts
touch hooks/use-supabase.ts

# Create type definitions
touch types/auth.ts
touch types/database.ts
touch types/stripe.ts
```

### **Step 7: Update Package.json Scripts**

Open `package.json` and update the scripts section:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "playwright:install": "playwright install"
  }
}
```

### **Step 8: Configure Jest**

Create `jest.config.js`:

```javascript
const nextJest = require('next/jest');

const createJestConfig = nextJest({
  dir: './',
});

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  testEnvironment: 'jest-environment-jsdom',
};

module.exports = createJestConfig(customJestConfig);
```

Create `jest.setup.js`:

```javascript
import '@testing-library/jest-dom';
```

### **Step 9: Configure Playwright**

Create `playwright.config.ts`:

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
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
  ],

  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

Create test directory:

```bash
mkdir -p tests/e2e tests/unit tests/integration
```

### **Step 10: Update TypeScript Configuration**

Open `tsconfig.json` and ensure it includes these paths:

```json
{
  "compilerOptions": {
    "target": "es5",
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### **Step 11: Start Development Server**

Run these commands to make sure everything is working:

```bash
# Install Playwright browsers
npm run playwright:install

# Start the development server
npm run dev
```

Open http://localhost:3000 in your browser - you should see the Next.js welcome page!

---

## ✅ **Day 1-2 Completion Checklist**

### **Setup Verification:**
- [ ] Next.js project created successfully
- [ ] All dependencies installed without errors
- [ ] Environment variables configured
- [ ] Tailwind CSS configured and working
- [ ] Project structure created
- [ ] Jest and Playwright configured
- [ ] TypeScript configuration updated
- [ ] Development server starts successfully
- [ ] No console errors in browser

### **Next Step:**
Once all items above are checked, proceed to **Day 3-4: Database Setup with Supabase**.

---

## 🔧 **Troubleshooting**

### **Common Issues:**

1. **"Module not found" errors**:
   - Run `npm install` again
   - Delete `node_modules` and package-lock.json, then run `npm install`

2. **Tailwind CSS not working**:
   - Check that `tailwind.config.js` is correct
   - Ensure global styles are imported in `_app.tsx`

3. **TypeScript errors**:
   - Run `npm run type-check` to see specific issues
   - Ensure all imports are correctly typed

4. **Environment variables not loading**:
   - Restart the development server after changing `.env.local`
   - Ensure variable names match exactly

5. **Playwright browsers not installing**:
   - Run `npx playwright install` with admin privileges
   - Check if firewall is blocking downloads

### **Getting Help:**
- Check the terminal output for specific error messages
- Look at the browser console for JavaScript errors
- Ensure all steps were followed in the correct order

**Once your development environment is set up and working, let me know and we'll move to Day 3-4: Database Setup!** 🚀