# Phase 1: Foundation - Detailed Specifications

## 🎯 **Phase 1 Goal**
Build the absolute foundation: restaurant signup, authentication, payment, and basic dashboard.

---

## 🏗️ **Technical Architecture**

### **Database Schema (Supabase)**
```sql
-- Restaurants table
CREATE TABLE restaurants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  address TEXT,
  logo_url TEXT,
  google_id VARCHAR(255) UNIQUE,
  plan_id UUID REFERENCES plans(id),
  stripe_customer_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  status VARCHAR(50) DEFAULT 'active' -- active, inactive, suspended
);

-- Plans table
CREATE TABLE plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  max_coupons INTEGER NOT NULL,
  features JSONB,
  stripe_price_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true
);

-- Users table (for restaurant owners)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  google_id VARCHAR(255) UNIQUE,
  restaurant_id UUID REFERENCES restaurants(id),
  role VARCHAR(50) DEFAULT 'owner', -- owner, admin, staff
  created_at TIMESTAMP DEFAULT NOW(),
  last_login TIMESTAMP
);
```

### **Technology Stack**
- **Frontend**: Next.js 14 with TypeScript
- **Backend**: Next.js API Routes (for simplicity)
- **Database**: Supabase (PostgreSQL with real-time features)
- **Authentication**: NextAuth.js with Google OAuth
- **Payments**: Stripe
- **Styling**: Tailwind CSS
- **Deployment**: Vercel

---

## 📱 **Pages & Components**

### **1. Landing Page (/)**
**Purpose**: Marketing page that explains the service
**Components**:
- Hero section with value proposition
- Features overview
- Pricing table
- Call-to-action buttons
- Testimonials (placeholder)

### **2. Signup Page (/signup)**
**Purpose**: Restaurant registration with Google OAuth
**Fields**:
- Google Sign-In button
- Restaurant name (pre-filled from Google account)
- Restaurant email (pre-filled)
- Phone number (optional)
- Address (optional)
- Terms & Conditions checkbox

### **3. Plan Selection Page (/plans)**
**Purpose**: Choose subscription plan
**Features**:
- Three plan cards (Starter $49, Professional $99, Unlimited $199)
- Feature comparison table
- Monthly/Annual toggle (optional for future)
- "Continue to Payment" button

### **4. Payment Page (/payment)**
**Purpose**: Collect payment information
**Components**:
- Stripe payment form
- Plan summary
- Coupon code field (for future promotions)
- Back button to change plan
- Payment processing status

### **5. Dashboard Page (/dashboard)**
**Purpose**: Main restaurant dashboard (empty for now)
**Components**:
- Welcome message with restaurant name
- Quick stats (placeholder cards)
- Navigation menu
- Settings button
- Help/Support link

### **6. Settings Page (/settings)**
**Purpose**: Restaurant profile management
**Fields**:
- Restaurant name
- Contact information
- Logo upload
- Plan management
- Team member management (placeholder)
- Logout button

---

## 🔐 **Authentication Flow**

### **Google OAuth Setup**
```javascript
// next-auth configuration
export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    })
  ],
  callbacks: {
    async signIn({ user, account }) {
      // Check if user exists in our database
      // Create or update user record
      // Link to restaurant if exists
      return true;
    },
    async session({ session, token }) {
      // Add user ID and restaurant info to session
      return session;
    }
  }
};
```

### **Session Management**
- JWT tokens stored in httpOnly cookies
- Sessions expire after 7 days
- Automatic refresh on activity
- Logout clears all session data

---

## 💳 **Payment Integration**

### **Stripe Setup**
```javascript
// Stripe payment processing
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Create checkout session
async function createCheckoutSession(planId, customerId) {
  const plan = await getPlan(planId);

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    line_items: [{
      price: plan.stripe_price_id,
      quantity: 1,
    }],
    mode: 'subscription',
    success_url: `${process.env.NEXTAUTH_URL}/dashboard?success=true`,
    cancel_url: `${process.env.NEXTAUTH_URL}/plans?canceled=true`,
  });

  return session;
}
```

### **Plan Management**
- Three predefined plans with fixed pricing
- Stripe subscription management
- Webhook for payment status updates
- Automatic plan downgrades/upgrades

---

## 🎨 **Design System**

### **Color Palette**
```css
:root {
  /* Primary Colors */
  --primary-50: #eff6ff;
  --primary-500: #3b82f6;
  --primary-600: #2563eb;
  --primary-700: #1d4ed8;

  /* Secondary Colors */
  --secondary-50: #fef3c7;
  --secondary-500: #f59e0b;
  --secondary-600: #d97706;

  /* Neutral Colors */
  --gray-50: #f9fafb;
  --gray-500: #6b7280;
  --gray-900: #111827;

  /* Status Colors */
  --success: #10b981;
  --warning: #f59e0b;
  --error: #ef4444;
}
```

### **Typography**
- **Font**: Inter (Google Fonts)
- **Headings**: font-semibold, tracking-tight
- **Body**: font-normal, leading-relaxed
- **Buttons**: font-medium

### **Component Library**
```typescript
// Button component
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'outline';
  size: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}

// Input component
interface InputProps {
  label: string;
  type: 'text' | 'email' | 'tel';
  placeholder?: string;
  required?: boolean;
  error?: string;
}

// Card component
interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}
```

---

## 📱 **Mobile Responsiveness**

### **Breakpoints**
```css
/* Mobile */
@media (max-width: 768px) {
  .container { padding: 1rem; }
  .grid { grid-template-columns: 1fr; }
  .text-xl { font-size: 1.25rem; }
}

/* Tablet */
@media (min-width: 769px) and (max-width: 1024px) {
  .container { padding: 2rem; }
  .grid { grid-template-columns: repeat(2, 1fr); }
}

/* Desktop */
@media (min-width: 1025px) {
  .container { max-width: 1200px; margin: 0 auto; }
  .grid { grid-template-columns: repeat(3, 1fr); }
}
```

### **Mobile-First Design**
- Single column layout on mobile
- Touch-friendly button sizes (minimum 44px)
- Readable font sizes (16px minimum)
- Proper spacing for thumb navigation

---

## ✅ **Phase 1 Acceptance Criteria Checklist**

### **Functional Requirements**
- [ ] User can sign up with Google account
- [ ] Restaurant information is saved correctly
- [ ] User can select subscription plan
- [ ] Payment processing works with Stripe
- [ ] User is redirected to dashboard after successful payment
- [ ] Dashboard shows restaurant name and basic info
- [ ] User can logout and login again
- [ ] Session persistence works correctly

### **Technical Requirements**
- [ ] Database schema implemented correctly
- [ ] API endpoints respond correctly
- [ ] Authentication tokens are secure
- [ ] Forms validate all inputs
- [ ] Error handling works for all scenarios
- [ ] Responsive design works on all devices
- [ ] Page load times < 3 seconds
- [ ] No console errors

### **Security Requirements**
- [ ] SQL injection protection
- [ ] XSS protection
- [ ] CSRF protection
- [ ] Secure session management
- [ ] Input validation and sanitization
- [ ] HTTPS only in production
- [ ] Environment variables secure

### **User Experience Requirements**
- [ ] Clear error messages
- [ ] Loading states for all async operations
- [ ] Intuitive navigation
- [ ] Mobile-friendly interface
- [ ] Accessibility compliance (WCAG 2.1 AA)
- [ ] Smooth transitions and micro-interactions

---

## 🧪 **Testing Plan**

### **Unit Tests**
```javascript
// Example test for user signup
describe('User Signup', () => {
  test('should create user with valid Google account', async () => {
    const mockUser = {
      email: 'test@restaurant.com',
      name: 'Test Restaurant',
      googleId: 'google123'
    };

    const result = await createUser(mockUser);
    expect(result.email).toBe(mockUser.email);
    expect(result.name).toBe(mockUser.name);
  });

  test('should reject duplicate email addresses', async () => {
    // Test implementation
  });
});
```

### **Integration Tests**
```javascript
// Test complete signup flow
describe('Complete Signup Flow', () => {
  test('should complete full signup process', async () => {
    // 1. Mock Google OAuth
    // 2. Select plan
    // 3. Process payment
    // 4. Verify dashboard access
  });
});
```

### **E2E Tests (Playwright)**
```javascript
// Test signup from user perspective
test('user can sign up and access dashboard', async ({ page }) => {
  await page.goto('/signup');
  await page.click('[data-testid="google-sign-in"]');
  // Mock Google OAuth response
  await page.fill('[data-testid="restaurant-name"]', 'Test Restaurant');
  await page.click('[data-testid="continue-button"]');
  // Continue through plan selection and payment
  await expect(page).toHaveURL('/dashboard');
});
```

---

## 📊 **Performance Targets**

### **Page Load Times**
- **First Contentful Paint**: < 1.5 seconds
- **Largest Contentful Paint**: < 2.5 seconds
- **Time to Interactive**: < 3 seconds
- **Cumulative Layout Shift**: < 0.1

### **Database Performance**
- **Query response time**: < 100ms
- **Connection pool**: 10 connections max
- **Index optimization**: All foreign keys indexed

### **API Performance**
- **Response time**: < 200ms for all endpoints
- **Error rate**: < 1%
- **Throughput**: 100 requests/second minimum

---

## 🚨 **Error Handling**

### **Form Validation Errors**
```typescript
// Validation schema
const restaurantSchema = z.object({
  name: z.string().min(2, 'Restaurant name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^\d{10}$/, 'Phone number must be 10 digits'),
  address: z.string().min(5, 'Address must be at least 5 characters')
});
```

### **API Error Responses**
```typescript
// Standard error response format
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: string;
  requestId: string;
}
```

### **User-Friendly Error Messages**
- "Google account is already registered"
- "Payment processing failed. Please try again."
- "Plan selection is required"
- "Network error. Please check your connection."

---

## 📋 **Phase 1 Deliverables**

1. **Working Restaurant Signup Flow**
   - Google OAuth integration
   - Restaurant information collection
   - Database storage

2. **Plan Selection & Payment**
   - Three-tier pricing display
   - Stripe payment processing
   - Subscription management

3. **Basic Dashboard**
   - Restaurant information display
   - Navigation structure
   - Settings access

4. **Quality Assurance**
   - All acceptance criteria met
   - Mobile responsive design
   - Performance benchmarks achieved
   - Security requirements satisfied

5. **Documentation**
   - API documentation
   - Database schema documentation
   - Deployment instructions
   - Testing procedures

---

**Once Phase 1 is complete and fully tested, we can proceed to Phase 2: QR Code Generation and Display System.**

**Remember: Do not proceed to Phase 2 until ALL Phase 1 acceptance criteria are met and tested!**