# Phase 1 Implementation Guide

## 🚀 **Step-by-Step Implementation**

### **Day 1-2: Project Setup**

#### **1. Initialize Next.js Project**
```bash
npx create-next-app@latest restaurant-coupon-platform
cd restaurant-coupon-platform

# Install dependencies
npm install @supabase/supabase-js
npm install next-auth
npm install stripe
npm install @types/node
npm install tailwindcss
npm install lucide-react
npm install zod
npm install @hookform/resolvers
npm install react-hook-form

# Install dev dependencies
npm install -D @types/react @types/react-dom
npm install -D eslint
npm install -D prettier
npm install -D jest
npm install -D @testing-library/react
npm install -D @testing-library/jest-dom
npm install -D playwright
```

#### **2. Environment Setup**
```bash
# Create .env.local file
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Stripe
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
```

#### **3. Tailwind CSS Setup**
```bash
npx tailwindcss init -p
```

```javascript
// tailwind.config.js
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        secondary: {
          50: '#fef3c7',
          500: '#f59e0b',
          600: '#d97706',
        },
      },
    },
  },
  plugins: [],
};
```

### **Day 3-4: Database Setup**

#### **1. Supabase Setup**
```javascript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

// Service role client for admin operations
export const supabaseAdmin = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
```

#### **2. Database Schema SQL**
```sql
-- Run these in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Plans table
CREATE TABLE plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  max_coupons INTEGER NOT NULL,
  features JSONB,
  stripe_price_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true
);

-- Insert default plans
INSERT INTO plans (name, price, max_coupons, features, stripe_price_id) VALUES
('Starter', 49.00, 100, '{"qr_codes": true, "basic_analytics": true, "email_support": true}', 'price_starter'),
('Professional', 99.00, 500, '{"qr_codes": true, "advanced_analytics": true, "priority_support": true, "custom_branding": true}', 'price_professional'),
('Unlimited', 199.00, -1, '{"qr_codes": true, "advanced_analytics": true, "priority_support": true, "custom_branding": true, "api_access": true}', 'price_unlimited');

-- Restaurants table
CREATE TABLE restaurants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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
  status VARCHAR(50) DEFAULT 'active'
);

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  google_id VARCHAR(255) UNIQUE,
  restaurant_id UUID REFERENCES restaurants(id),
  role VARCHAR(50) DEFAULT 'owner',
  created_at TIMESTAMP DEFAULT NOW(),
  last_login TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_restaurants_email ON restaurants(email);
CREATE INDEX idx_users_google_id ON users(google_id);
CREATE INDEX idx_users_restaurant_id ON users(restaurant_id);
```

### **Day 5-6: Authentication Setup**

#### **1. NextAuth Configuration**
```typescript
// pages/api/auth/[...nextauth].ts
import NextAuth, { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { supabase } from '../../../lib/supabase';

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'google') {
        const { data: existingUser } = await supabase
          .from('users')
          .select('*')
          .eq('google_id', user.id)
          .single();

        if (!existingUser) {
          // Create new user
          const { data: newUser } = await supabase
            .from('users')
            .insert({
              email: user.email!,
              name: user.name!,
              google_id: user.id,
            })
            .select()
            .single();

          return newUser;
        }

        // Update last login
        await supabase
          .from('users')
          .update({ last_login: new Date().toISOString() })
          .eq('google_id', user.id);

        return existingUser;
      }
      return user;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.restaurantId = token.restaurantId as string;
        session.user.role = token.role as string;
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        // Get user from database
        const { data: dbUser } = await supabase
          .from('users')
          .select('*, restaurants(*)')
          .eq('email', user.email)
          .single();

        if (dbUser) {
          token.id = dbUser.id;
          token.restaurantId = dbUser.restaurant_id;
          token.role = dbUser.role;
          token.planId = dbUser.restaurants?.plan_id;
        }
      }
      return token;
    },
  },
  pages: {
    signIn: '/signup',
    error: '/auth/error',
  },
};

export default NextAuth(authOptions);
```

#### **2. Auth Provider Setup**
```typescript
// components/AuthProvider.tsx
'use client';
import { SessionProvider } from 'next-auth/react';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  return <SessionProvider>{children}</SessionProvider>;
}
```

### **Day 7-8: Core Pages Implementation**

#### **1. Signup Page**
```typescript
// pages/signup.tsx
import { GetServerSideProps } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from './api/auth/[...nextauth]';
import { AuthProvider } from '../components/AuthProvider';
import SignupForm from '../components/SignupForm';

export default function Signup() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <h2 className="text-center text-3xl font-extrabold text-gray-900">
            Create Your Restaurant Account
          </h2>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
            <SignupForm />
          </div>
        </div>
      </div>
    </AuthProvider>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getServerSession(context.req, context.res, authOptions);

  if (session) {
    return {
      redirect: {
        destination: '/dashboard',
        permanent: false,
      },
    };
  }

  return {
    props: {},
  };
};
```

#### **2. Signup Form Component**
```typescript
// components/SignupForm.tsx
'use client';
import { signIn } from 'next-auth/react';
import { useState } from 'react';

export default function SignupForm() {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signIn('google', { callbackUrl: '/plans' });
    } catch (error) {
      console.error('Sign in error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full flex justify-center items-center py-3 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
          ) : (
            <>
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign up with Google
            </>
          )}
        </button>
      </div>

      <div className="text-sm text-center">
        <p className="text-gray-600">
          By signing up, you agree to our{' '}
          <a href="/terms" className="font-medium text-primary-600 hover:text-primary-500">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="/privacy" className="font-medium text-primary-600 hover:text-primary-500">
            Privacy Policy
          </a>
        </p>
      </div>
    </div>
  );
}
```

### **Day 9-10: Plan Selection & Payment**

#### **1. Plans Page**
```typescript
// pages/plans.tsx
'use client';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useEffect } from 'react';

const plans = [
  {
    name: 'Starter',
    price: 49,
    maxCoupons: 100,
    features: [
      '100 coupons per month',
      'Basic QR code generation',
      'Simple analytics dashboard',
      'Email support',
    ],
    stripePriceId: 'price_starter',
  },
  {
    name: 'Professional',
    price: 99,
    maxCoupons: 500,
    features: [
      '500 coupons per month',
      'Advanced QR code customization',
      'Detailed analytics and reporting',
      'Priority support',
      'Custom branding options',
    ],
    stripePriceId: 'price_professional',
    popular: true,
  },
  {
    name: 'Unlimited',
    price: 199,
    maxCoupons: -1,
    features: [
      'Unlimited coupons',
      'All features included',
      'Advanced analytics',
      'Dedicated support',
      'Custom branding',
      'API access',
    ],
    stripePriceId: 'price_unlimited',
  },
];

export default function Plans() {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!session) {
      router.push('/signup');
    }
  }, [session, router]);

  const handleSubscribe = async (plan: typeof plans[0]) => {
    setLoading(true);
    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          planId: plan.stripePriceId,
          userEmail: session?.user?.email,
        }),
      });

      const { sessionId } = await response.json();

      // Redirect to Stripe Checkout
      const stripe = (await import('@stripe/stripe-js')).then(
        (Stripe) => Stripe.loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)
      );

      const { error } = await (await stripe).redirectToCheckout({
        sessionId,
      });

      if (error) {
        console.error('Stripe redirect error:', error);
      }
    } catch (error) {
      console.error('Subscription error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!session) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-16 px-4 sm:py-24 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">
            Choose Your Plan
          </h1>
          <p className="mt-6 text-xl text-gray-600">
            Start with a free trial, upgrade anytime
          </p>
        </div>

        <div className="mt-12 space-y-4 sm:mt-16 sm:space-y-0 sm:grid sm:grid-cols-3 sm:gap-6 lg:max-w-4xl lg:mx-auto xl:max-w-none xl:mx-0 xl:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`border border-gray-200 rounded-lg shadow-sm divide-y divide-gray-200 ${
                plan.popular
                  ? 'border-2 border-primary-500 ring-2 ring-primary-500'
                  : ''
              }`}
            >
              {plan.popular && (
                <div className="bg-primary-500 text-center py-2 px-4 rounded-t-lg">
                  <span className="text-white font-semibold">Most Popular</span>
                </div>
              )}

              <div className="p-6">
                <h2 className="text-lg leading-6 font-medium text-gray-900">
                  {plan.name}
                </h2>
                <p className="mt-4">
                  <span className="text-4xl font-extrabold text-gray-900">
                    ${plan.price}
                  </span>
                  <span className="text-base text-gray-500">/month</span>
                </p>
                <ul className="mt-6 space-y-4">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex">
                      <svg
                        className="flex-shrink-0 h-5 w-5 text-green-500"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="ml-3 text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => handleSubscribe(plan)}
                  disabled={loading}
                  className={`mt-8 block w-full bg-primary-600 border border-primary-600 rounded-md py-3 text-sm font-semibold text-white text-center hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 ${
                    plan.popular ? 'ring-2 ring-primary-500 ring-offset-2' : ''
                  }`}
                >
                  {loading ? 'Processing...' : `Subscribe to ${plan.name}`}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

### **Day 11-12: Stripe Integration**

#### **1. Stripe Checkout API**
```typescript
// pages/api/create-checkout-session.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { supabase } from '../../../lib/supabase';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { planId, userEmail } = req.body;

    // Get user from database
    const { data: user } = await supabase
      .from('users')
      .select('restaurants(*)')
      .eq('email', userEmail)
      .single();

    let customerId = user?.restaurants?.stripe_customer_id;

    // Create customer if doesn't exist
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: userEmail,
        name: session.user?.name,
      });

      customerId = customer.id;

      // Update restaurant with customer ID
      await supabase
        .from('restaurants')
        .update({ stripe_customer_id: customerId })
        .eq('id', user?.restaurant_id);
    }

    // Create checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: planId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${req.headers.origin}/dashboard?success=true`,
      cancel_url: `${req.headers.origin}/plans?canceled=true`,
      metadata: {
        userId: user?.id,
        restaurantId: user?.restaurant_id,
      },
    });

    res.status(200).json({ sessionId: checkoutSession.id });
  } catch (error) {
    console.error('Stripe error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
```

#### **2. Stripe Webhook Handler**
```typescript
// pages/api/stripe-webhook.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '../../../lib/supabase';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
});

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const buf = await buffer(req);
  const sig = req.headers['stripe-signature']!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      buf,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return res.status(400).json({ error: 'Webhook signature verification failed' });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object as Stripe.Checkout.Session;

        // Update restaurant with plan info
        await supabase
          .from('restaurants')
          .update({
            plan_id: 'plan_id_from_session', // Map Stripe price to plan ID
            updated_at: new Date().toISOString(),
          })
          .eq('id', session.metadata?.restaurantId);

        break;

      case 'invoice.payment_succeeded':
        // Handle successful subscription payment
        break;

      case 'invoice.payment_failed':
        // Handle failed subscription payment
        break;

      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
}

// Helper function for raw body parsing
import { buffer } from 'micro';
```

### **Day 13-14: Basic Dashboard**

#### **1. Dashboard Page**
```typescript
// pages/dashboard.tsx
'use client';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/signup');
    }
  }, [status, router]);

  if (status === 'loading') {
    return <div>Loading...</div>;
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <h1 className="text-xl font-semibold text-gray-900">
                  Restaurant Coupons
                </h1>
              </div>
            </div>
            <div className="flex items-center">
              <span className="text-sm text-gray-700 mr-4">
                {session.user?.name}
              </span>
              <button
                onClick={() => router.push('/api/auth/signout')}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">
              Welcome back, {session.user?.name}!
            </h2>
            <p className="mt-2 text-gray-600">
              Your dashboard is ready. More features coming soon!
            </p>
          </div>

          {/* Placeholder Stats Cards */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-primary-500 rounded-md flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Total Coupons
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        Coming Soon
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Redeemed Today
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        Coming Soon
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Active Now
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        Coming Soon
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Team Members
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        Coming Soon
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Call to Action */}
          <div className="mt-8 text-center">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-medium text-blue-900">
                Phase 1 Complete! 🎉
              </h3>
              <p className="mt-2 text-blue-700">
                Your account is set up and ready. In Phase 2, we'll add QR code generation and coupon management features.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
```

### **Day 15: Testing & Quality Assurance**

#### **1. Run Tests**
```bash
# Run type checking
npm run type-check

# Run linting
npm run lint

# Run unit tests
npm run test

# Run E2E tests
npm run test:e2e
```

#### **2. Manual Testing Checklist**
- [ ] Google OAuth login works
- [ ] Restaurant signup completes successfully
- [ ] Plan selection works
- [ ] Stripe payment processes correctly
- [ ] Dashboard loads with user data
- [ ] Logout functionality works
- [ ] Mobile responsive design works
- [ ] All pages load < 3 seconds

#### **3. Browser Testing**
- [ ] Chrome (latest version)
- [ ] Firefox (latest version)
- [ ] Safari (latest version)
- [ ] Edge (latest version)
- [ ] Mobile Chrome (Android)
- [ ] Mobile Safari (iOS)

---

## ✅ **Phase 1 Completion Criteria**

Before moving to Phase 2, verify ALL of the following:

### **Functional Requirements**
- [ ] Restaurant can sign up with Google account
- [ ] Restaurant information is saved to database
- [ ] User can select and pay for subscription plan
- [ ] Stripe payment processing works correctly
- [ ] User can access dashboard after payment
- [ ] Dashboard shows restaurant information
- [ ] User can logout and login again
- [ ] Session persistence works across browser refresh

### **Technical Requirements**
- [ ] All API endpoints respond correctly
- [ ] Database schema implemented correctly
- [ ] Authentication tokens are secure and persistent
- [ ] All forms validate input correctly
- [ ] Error handling works for all scenarios
- [ ] Responsive design works on all devices
- [ ] Page load times meet performance targets
- [ ] No console errors on any page

### **Security Requirements**
- [ ] SQL injection protection implemented
- [ ] XSS protection implemented
- [ ] CSRF protection implemented
- [ ] Secure session management
- [ ] Input validation and sanitization
- [ ] HTTPS only (in production)
- [ ] Environment variables secure

### **User Experience Requirements**
- [ ] Clear error messages displayed
- [ ] Loading states for all async operations
- [ ] Intuitive navigation and user flow
- [ ] Mobile-friendly interface
- [ ] Accessibility compliance (WCAG 2.1 AA)
- [ ] Smooth transitions and micro-interactions

---

**🚀 Once ALL Phase 1 criteria are met and tested, you can proceed to Phase 2: QR Code Generation and Display System!**

**Remember: Do NOT proceed until every single item on this checklist is complete and working perfectly!**