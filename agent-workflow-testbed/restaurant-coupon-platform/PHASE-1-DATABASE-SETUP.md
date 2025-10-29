# Phase 1 Database Setup - Supabase Configuration

## 🗄️ **Day 3-4: Database Schema and Supabase Setup**

### **Step 1: Create Supabase Account and Project**

1. **Go to [supabase.com](https://supabase.com)**
2. **Sign up** for a free account
3. **Create new project**:
   - Organization name: "Restaurant Coupon Platform"
   - Project name: "restaurant-coupons"
   - Database password: Generate a strong password
   - Region: Choose closest to your target users
   - Pricing plan: Free tier is fine for now

4. **Save your project details**:
   - Project URL
   - Database password
   - API keys

### **Step 2: Configure Environment Variables**

Update your `.env.local` file with your Supabase credentials:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

You can find these values in your Supabase project:
- Go to Settings → API
- Copy the Project URL and keys

### **Step 3: Create Database Tables**

Go to the **SQL Editor** in your Supabase dashboard and run these SQL commands:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom enum for user roles
CREATE TYPE user_role AS ENUM ('owner', 'admin', 'staff');

-- Create custom enum for restaurant status
CREATE TYPE restaurant_status AS ENUM ('active', 'inactive', 'suspended');

-- Create custom enum for plan status
CREATE TYPE plan_status AS ENUM ('active', 'inactive');

-- Plans table
CREATE TABLE plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  max_coupons INTEGER NOT NULL CHECK (max_coupons >= 0),
  features JSONB NOT NULL DEFAULT '{}',
  stripe_price_id VARCHAR(255) UNIQUE,
  billing_interval VARCHAR(20) DEFAULT 'month' CHECK (billing_interval IN ('month', 'year')),
  status plan_status DEFAULT 'active',
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_popular BOOLEAN DEFAULT false
);

-- Insert default plans
INSERT INTO plans (name, description, price, max_coupons, features, stripe_price_id, sort_order, is_popular) VALUES
(
  'Starter',
  'Perfect for small restaurants just getting started with digital coupons',
  49.00,
  100,
  '{
    "qr_codes": true,
    "basic_analytics": true,
    "email_support": true,
    "mobile_scanning": true,
    "coupon_tracking": true
  }',
  'price_starter_monthly',
  1,
  false
),
(
  'Professional',
  'Ideal for growing restaurants with multiple locations',
  99.00,
  500,
  '{
    "qr_codes": true,
    "advanced_analytics": true,
    "priority_support": true,
    "custom_branding": true,
    "mobile_scanning": true,
    "coupon_tracking": true,
    "multi_location": true,
    "export_data": true
  }',
  'price_professional_monthly',
  2,
  true
),
(
  'Unlimited',
  'Everything you need for large restaurant chains and enterprises',
  199.00,
  -1,
  '{
    "qr_codes": true,
    "advanced_analytics": true,
    "priority_support": true,
    "custom_branding": true,
    "mobile_scanning": true,
    "coupon_tracking": true,
    "multi_location": true,
    "export_data": true,
    "api_access": true,
    "white_label": true,
    "dedicated_support": true
  }',
  'price_unlimited_monthly',
  3,
  false
);

-- Restaurants table
CREATE TABLE restaurants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  website VARCHAR(255),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(50),
  zip_code VARCHAR(20),
  country VARCHAR(50),
  logo_url TEXT,
  description TEXT,
  google_id VARCHAR(255) UNIQUE,
  plan_id UUID REFERENCES plans(id),
  stripe_customer_id VARCHAR(255) UNIQUE,
  status restaurant_status DEFAULT 'active',
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  trial_ends_at TIMESTAMP WITH TIME ZONE,
  subscription_cancelled_at TIMESTAMP WITH TIME ZONE
);

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  avatar_url TEXT,
  google_id VARCHAR(255) UNIQUE,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  role user_role DEFAULT 'owner',
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_restaurants_email ON restaurants(email);
CREATE INDEX idx_restaurants_slug ON restaurants(slug);
CREATE INDEX idx_restaurants_status ON restaurants(status);
CREATE INDEX idx_restaurants_plan_id ON restaurants(plan_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_google_id ON users(google_id);
CREATE INDEX idx_users_restaurant_id ON users(restaurant_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_plans_status ON plans(status);
CREATE INDEX idx_plans_sort_order ON plans(sort_order);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_restaurants_updated_at BEFORE UPDATE ON restaurants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) policies
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;

-- Policies for plans table (public read access)
CREATE POLICY "Plans are viewable by everyone" ON plans
    FOR SELECT USING (status = 'active');

-- Policies for restaurants table
CREATE POLICY "Restaurant owners can view their own restaurant" ON restaurants
    FOR SELECT USING (
        auth.uid() IN (
            SELECT id FROM users WHERE restaurant_id = restaurants.id
        )
    );

CREATE POLICY "Restaurant owners can update their own restaurant" ON restaurants
    FOR UPDATE USING (
        auth.uid() IN (
            SELECT id FROM users WHERE restaurant_id = restaurants.id AND role = 'owner'
        )
    );

-- Policies for users table
CREATE POLICY "Users can view their own user data" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Restaurant owners can view their team" ON users
    FOR SELECT USING (
        auth.uid() IN (
            SELECT id FROM users WHERE restaurant_id = users.restaurant_id AND role = 'owner'
        )
    );

CREATE POLICY "Users can update their own profile" ON users
    FOR UPDATE USING (auth.uid() = id);
```

### **Step 4: Create Supabase Client Library**

Create `lib/supabase.ts`:

```typescript
import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Public Supabase client (for client-side usage)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false, // We'll use NextAuth for auth
  },
});

// Admin Supabase client (for server-side usage)
export const supabaseAdmin: SupabaseClient = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

// Helper functions for database operations
export const db = {
  // Restaurant operations
  async getRestaurant(id: string) {
    const { data, error } = await supabase
      .from('restaurants')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  async getRestaurantBySlug(slug: string) {
    const { data, error } = await supabase
      .from('restaurants')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error) throw error;
    return data;
  },

  async createRestaurant(restaurant: any) {
    const { data, error } = await supabase
      .from('restaurants')
      .insert(restaurant)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateRestaurant(id: string, updates: any) {
    const { data, error } = await supabase
      .from('restaurants')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // User operations
  async getUser(id: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*, restaurants(*)')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  async getUserByEmail(email: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*, restaurants(*)')
      .eq('email', email)
      .single();

    if (error) throw error;
    return data;
  },

  async createUser(user: any) {
    const { data, error } = await supabase
      .from('users')
      .insert(user)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateUser(id: string, updates: any) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Plan operations
  async getPlans() {
    const { data, error } = await supabase
      .from('plans')
      .select('*')
      .eq('status', 'active')
      .order('sort_order', { ascending: true });

    if (error) throw error;
    return data;
  },

  async getPlan(id: string) {
    const { data, error } = await supabase
      .from('plans')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  async getPlanByStripePriceId(stripePriceId: string) {
    const { data, error } = await supabase
      .from('plans')
      .select('*')
      .eq('stripe_price_id', stripePriceId)
      .single();

    if (error) throw error;
    return data;
  },
};

// Export types
export type Database = {
  public: {
    Tables: {
      restaurants: {
        Row: {
          id: string;
          name: string;
          slug: string;
          email: string;
          phone: string | null;
          website: string | null;
          address: string | null;
          city: string | null;
          state: string | null;
          zip_code: string | null;
          country: string | null;
          logo_url: string | null;
          description: string | null;
          google_id: string | null;
          plan_id: string | null;
          stripe_customer_id: string | null;
          status: 'active' | 'inactive' | 'suspended';
          settings: Record<string, any>;
          created_at: string;
          updated_at: string;
          trial_ends_at: string | null;
          subscription_cancelled_at: string | null;
        };
        Insert: Omit<Database['public']['Tables']['restaurants']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['restaurants']['Insert']>;
      };
      users: {
        Row: {
          id: string;
          email: string;
          name: string;
          avatar_url: string | null;
          google_id: string | null;
          restaurant_id: string | null;
          role: 'owner' | 'admin' | 'staff';
          is_active: boolean;
          last_login: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['users']['Insert']>;
      };
      plans: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          price: number;
          max_coupons: number;
          features: Record<string, any>;
          stripe_price_id: string | null;
          billing_interval: 'month' | 'year';
          status: 'active' | 'inactive';
          sort_order: number;
          created_at: string;
          updated_at: string;
          is_popular: boolean;
        };
        Insert: Omit<Database['public']['Tables']['plans']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['plans']['Insert']>;
      };
    };
  };
};
```

### **Step 5: Create Type Definitions**

Create `types/database.ts`:

```typescript
// Export the database types from Supabase
export type {
  Database,
} from '../lib/supabase';

// Additional type definitions
export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  email: string;
  phone?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  country?: string;
  logo_url?: string;
  description?: string;
  google_id?: string;
  plan_id?: string;
  stripe_customer_id?: string;
  status: 'active' | 'inactive' | 'suspended';
  settings: Record<string, any>;
  created_at: string;
  updated_at: string;
  trial_ends_at?: string;
  subscription_cancelled_at?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  google_id?: string;
  restaurant_id?: string;
  role: 'owner' | 'admin' | 'staff';
  is_active: boolean;
  last_login?: string;
  created_at: string;
  updated_at: string;
}

export interface Plan {
  id: string;
  name: string;
  description?: string;
  price: number;
  max_coupons: number;
  features: Record<string, boolean>;
  stripe_price_id?: string;
  billing_interval: 'month' | 'year';
  status: 'active' | 'inactive';
  sort_order: number;
  created_at: string;
  updated_at: string;
  is_popular: boolean;
}

export interface UserWithRestaurant extends User {
  restaurants?: Restaurant;
}

export interface RestaurantWithPlan extends Restaurant {
  plans?: Plan;
}
```

### **Step 6: Create Custom Hooks**

Create `hooks/use-supabase.ts`:

```typescript
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { User, Restaurant, Plan } from '../types/database';

// Hook to get current user with restaurant data
export function useAuthUser() {
  const [user, setUser] = useState<UserWithRestaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadUser() {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();

        if (authUser) {
          // Get user from our database
          const { data: userData } = await supabase
            .from('users')
            .select('*, restaurants(*)')
            .eq('email', authUser.email)
            .single();

          if (userData) {
            setUser(userData);
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  return { user, loading, error };
}

// Hook to get plans
export function usePlans() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadPlans() {
      try {
        const { data } = await supabase
          .from('plans')
          .select('*')
          .eq('status', 'active')
          .order('sort_order', { ascending: true });

        setPlans(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    loadPlans();
  }, []);

  return { plans, loading, error };
}

// Hook to get restaurant data
export function useRestaurant(restaurantId?: string) {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!restaurantId) {
      setLoading(false);
      return;
    }

    async function loadRestaurant() {
      try {
        const { data } = await supabase
          .from('restaurants')
          .select('*')
          .eq('id', restaurantId)
          .single();

        setRestaurant(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    loadRestaurant();
  }, [restaurantId]);

  return { restaurant, loading, error };
}
```

### **Step 7: Create Validation Schemas**

Create `lib/validations.ts`:

```typescript
import { z } from 'zod';

// Restaurant validation schemas
export const restaurantSchema = z.object({
  name: z.string()
    .min(2, 'Restaurant name must be at least 2 characters')
    .max(100, 'Restaurant name must be less than 100 characters'),
  email: z.string()
    .email('Invalid email address'),
  phone: z.string()
    .regex(/^\d{10}$/, 'Phone number must be 10 digits')
    .optional()
    .or(z.literal('')),
  website: z.string()
    .url('Invalid website URL')
    .optional()
    .or(z.literal('')),
  address: z.string()
    .min(5, 'Address must be at least 5 characters')
    .optional()
    .or(z.literal('')),
  city: z.string()
    .min(2, 'City must be at least 2 characters')
    .optional()
    .or(z.literal('')),
  state: z.string()
    .min(2, 'State must be at least 2 characters')
    .optional()
    .or(z.literal('')),
  zip_code: z.string()
    .regex(/^\d{5}(-\d{4})?$/, 'Invalid ZIP code')
    .optional()
    .or(z.literal('')),
  description: z.string()
    .max(500, 'Description must be less than 500 characters')
    .optional()
    .or(z.literal('')),
});

// User validation schemas
export const userSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters'),
  email: z.string()
    .email('Invalid email address'),
  role: z.enum(['owner', 'admin', 'staff']),
  restaurant_id: z.string()
    .uuid('Invalid restaurant ID'),
});

// Plan validation schemas
export const planSchema = z.object({
  name: z.string()
    .min(2, 'Plan name must be at least 2 characters')
    .max(100, 'Plan name must be less than 100 characters'),
  description: z.string()
    .max(500, 'Description must be less than 500 characters')
    .optional(),
  price: z.number()
    .min(0, 'Price must be positive'),
  max_coupons: z.number()
    .min(0, 'Max coupons must be positive'),
  features: z.record(z.boolean()),
  billing_interval: z.enum(['month', 'year']),
  sort_order: z.number()
    .min(0, 'Sort order must be positive'),
});

// Type exports
export type RestaurantInput = z.infer<typeof restaurantSchema>;
export type UserInput = z.infer<typeof userSchema>;
export type PlanInput = z.infer<typeof planSchema>;
```

### **Step 8: Test Database Connection**

Create a simple test to verify your database connection works:

Create `tests/unit/supabase.test.ts`:

```typescript
import { describe, it, expect } from '@jest/globals';
import { db, supabase } from '../../lib/supabase';

describe('Supabase Connection', () => {
  it('should connect to Supabase successfully', async () => {
    // Test basic connection
    const { data, error } = await supabase.from('plans').select('count');

    expect(error).toBeNull();
    expect(data).toBeDefined();
  });

  it('should fetch plans successfully', async () => {
    const plans = await db.getPlans();

    expect(Array.isArray(plans)).toBe(true);
    expect(plans.length).toBeGreaterThan(0);

    // Check if we have our three default plans
    const planNames = plans.map(plan => plan.name);
    expect(planNames).toContain('Starter');
    expect(planNames).toContain('Professional');
    expect(planNames).toContain('Unlimited');
  });

  it('should validate plan structure', async () => {
    const plans = await db.getPlans();
    const plan = plans[0];

    expect(plan).toHaveProperty('id');
    expect(plan).toHaveProperty('name');
    expect(plan).toHaveProperty('price');
    expect(plan).toHaveProperty('max_coupons');
    expect(plan).toHaveProperty('features');
    expect(typeof plan.features).toBe('object');
  });
});
```

Run the test:

```bash
npm run test
```

### **Step 9: Create Database Utilities**

Create `utils/database-helpers.ts`:

```typescript
import { createHash } from 'crypto';
import type { Restaurant } from '../types/database';

// Generate a unique slug for a restaurant
export function generateRestaurantSlug(name: string): string {
  const baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();

  // Add random suffix for uniqueness
  const randomSuffix = Math.random().toString(36).substring(2, 8);
  return `${baseSlug}-${randomSuffix}`;
}

// Validate email format
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validate phone number format (10 digits)
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^\d{10}$/;
  return phoneRegex.test(phone);
}

// Format phone number for display
export function formatPhoneNumber(phone: string): string {
  if (!phone || phone.length !== 10) return phone;

  return `(${phone.slice(0, 3)}) ${phone.slice(3, 6)}-${phone.slice(6)}`;
}

// Create a restaurant-friendly error message
export function getDatabaseErrorMessage(error: any): string {
  if (typeof error === 'string') return error;

  if (error?.message) {
    // Supabase specific errors
    if (error.message.includes('duplicate key')) {
      return 'This email address is already registered';
    }
    if (error.message.includes('violates check constraint')) {
      return 'Invalid data provided. Please check your input.';
    }
    if (error.message.includes('not-null constraint')) {
      return 'Required field is missing';
    }

    return error.message;
  }

  return 'An unexpected error occurred';
}

// Create a hash for sensitive data
export function createHash(data: string): string {
  return createHash('sha256').update(data).digest('hex');
}

// Validate restaurant data
export function validateRestaurantData(data: Partial<Restaurant>): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!data.name || data.name.trim().length < 2) {
    errors.push('Restaurant name is required');
  }

  if (!data.email || !isValidEmail(data.email)) {
    errors.push('Valid email address is required');
  }

  if (data.phone && !isValidPhone(data.phone)) {
    errors.push('Phone number must be 10 digits');
  }

  if (data.website && !data.website.startsWith('http')) {
    errors.push('Website must start with http:// or https://');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
```

---

## ✅ **Day 3-4 Completion Checklist**

### **Database Setup Verification:**
- [ ] Supabase account created and project set up
- [ ] Environment variables configured correctly
- [ ] Database tables created with SQL script
- [ ] Default plans inserted successfully
- [ ] Row Level Security (RLS) policies implemented
- [ ] Indexes created for performance
- [ ] Supabase client library created and working
- [ ] Type definitions created
- [ ] Custom hooks implemented
- [ ] Validation schemas created
- [ ] Database connection test passes

### **Testing Your Setup:**

1. **Run the database test**:
   ```bash
   npm run test
   ```
   Should pass without errors

2. **Test the database manually**:
   - Go to your Supabase dashboard
   - Open Table Editor
   - Check that `plans` table has 3 records
   - Verify all tables were created correctly

3. **Test type checking**:
   ```bash
   npm run type-check
   ```
   Should complete without errors

### **Common Issues and Solutions:**

1. **SQL errors when creating tables**:
   - Make sure you're using the PostgreSQL editor in Supabase
   - Check that all SQL syntax is correct
   - Verify UUID extension is enabled first

2. **Environment variable errors**:
   - Double-check that variable names match exactly
   - Restart your development server after changing .env.local
   - Ensure no spaces around variable values

3. **RLS policy errors**:
   - Make sure policies are created after tables
   - Check that policy syntax is correct
   - Test policies with different user roles

4. **Type errors**:
   - Run `npm run type-check` to see specific issues
   - Ensure all imports are correctly typed
   - Check that Supabase types are generated correctly

### **Next Step:**
Once all items above are checked and working, proceed to **Day 5-6: Google OAuth Authentication System**.

---

## 🔧 **Database Connection Test**

To verify everything is working, run this command:

```bash
npm run dev
```

Then visit http://localhost:3000 in your browser and open the console. Run this test code:

```javascript
// Test database connection
fetch('/api/test-db')
  .then(res => res.json())
  .then(data => console.log('Database test result:', data))
  .catch(err => console.error('Database test error:', err));
```

If you see a success message with plan data, your database setup is working perfectly! 🎉

**Ready to move to authentication setup once your database is fully configured and tested?** 🚀