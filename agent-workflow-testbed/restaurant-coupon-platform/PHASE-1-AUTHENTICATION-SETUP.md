# Phase 1: Google OAuth Authentication Setup

## 🔐 **Day 5-6: Google OAuth Authentication System**

### **Step 1: Set Up Google Cloud Console for OAuth**

1. **Go to [Google Cloud Console](https://console.cloud.google.com/)**
2. **Create a new project** (or use existing one):
   - Click the project dropdown at the top
   - Click "NEW PROJECT"
   - Project name: "Restaurant Coupon Platform"
   - Click "CREATE"

3. **Enable Google+ API**:
   - Go to "APIs & Services" → "Library"
   - Search for "Google+ API"
   - Click on it and click "ENABLE"

4. **Create OAuth 2.0 Credentials**:
   - Go to "APIs & Services" → "Credentials"
   - Click "+ CREATE CREDENTIALS" → "OAuth client ID"
   - If prompted, configure the consent screen first:
     - Choose "External" for User Type
     - App name: "Restaurant Coupon Platform"
     - User support email: your email
     - Developer contact information: your email
     - Click "SAVE AND CONTINUE" through all steps (you can keep defaults)

5. **Create the OAuth Client ID**:
   - Application type: "Web application"
   - Name: "Restaurant Coupon Platform Web"
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
   - Click "CREATE"

6. **Save Your Credentials**:
   - Copy the **Client ID** and **Client Secret**
   - Add these to your `.env.local` file

### **Step 2: Update Environment Variables**

Add your Google OAuth credentials to `.env.local`:

```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate_random_secret_here

# Supabase Configuration (already set up)
NEXT_PUBLIC_SUPABASE_URL=https://ngrxzyrnlgdkgtglxkzw.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

Generate a new NextAuth secret:
```bash
openssl rand -base64 32
```

### **Step 3: Install NextAuth Dependencies**

```bash
npm install next-auth
npm install @next-auth/prisma-adapter
```

### **Step 4: Create NextAuth Configuration**

Create `pages/api/auth/[...nextauth].ts`:

```typescript
import NextAuth, { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { supabaseAdmin } from '../../../lib/supabase';

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: 'consent',
          access_type: 'offline',
          response_type: 'code',
        },
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  jwt: {
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google') {
        try {
          // Check if user exists in our database
          const { data: existingUser } = await supabaseAdmin
            .from('users')
            .select('*')
            .eq('google_id', user.id)
            .single();

          if (!existingUser) {
            // Create new user if doesn't exist
            const { data: newUser, error: createError } = await supabaseAdmin
              .from('users')
              .insert({
                email: user.email!,
                name: user.name!,
                avatar_url: user.image,
                google_id: user.id,
                is_active: true,
              })
              .select()
              .single();

            if (createError) {
              console.error('Error creating user:', createError);
              return false;
            }

            console.log('Created new user:', newUser);
            return true;
          } else {
            // Update last login time
            await supabaseAdmin
              .from('users')
              .update({
                last_login: new Date().toISOString(),
                avatar_url: user.image || existingUser.avatar_url,
                name: user.name || existingUser.name,
              })
              .eq('id', existingUser.id);

            // Check if user is inactive
            if (!existingUser.is_active) {
              return false;
            }

            console.log('User logged in:', existingUser);
            return true;
          }
        } catch (error) {
          console.error('Sign in error:', error);
          return false;
        }
      }
      return true;
    },
    async session({ session, token }) {
      if (token) {
        // Add user database info to session
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
        session.user.avatar_url = token.avatar_url as string;
        session.user.google_id = token.google_id as string;
        session.user.restaurant_id = token.restaurant_id as string;
        session.user.role = token.role as string;
        session.user.is_active = token.is_active as boolean;
      }
      return session;
    },
    async jwt({ token, user, account }) {
      // Persist data to token on initial sign in
      if (account && user) {
        try {
          // Get user from database
          const { data: dbUser } = await supabaseAdmin
            .from('users')
            .select('*, restaurants(*)')
            .eq('email', user.email)
            .single();

          if (dbUser) {
            token.id = dbUser.id;
            token.email = dbUser.email;
            token.name = dbUser.name;
            token.avatar_url = dbUser.avatar_url;
            token.google_id = dbUser.google_id;
            token.restaurant_id = dbUser.restaurant_id;
            token.role = dbUser.role;
            token.is_active = dbUser.is_active;
          }
        } catch (error) {
          console.error('JWT callback error:', error);
        }
      }
      return token;
    },
  },
  pages: {
    signIn: '/signup',
    error: '/auth/error',
    newUser: '/plans', // Redirect new users to plan selection
  },
  events: {
    async signIn(message) {
      console.log('User signed in:', message);
    },
    async signOut(message) {
      console.log('User signed out:', message);
    },
    async session(message) {
      console.log('Session created:', message);
    },
  },
  debug: process.env.NODE_ENV === 'development',
};

export default NextAuth(authOptions);
```

### **Step 5: Create Auth Provider**

Create `components/AuthProvider.tsx`:

```typescript
'use client';
import { SessionProvider } from 'next-auth/react';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  return (
    <SessionProvider
      session={null}
      refetchInterval={5 * 60} // Refetch every 5 minutes
      refetchOnWindowFocus={true}
    >
      {children}
    </SessionProvider>
  );
}
```

### **Step 6: Create Auth Hooks**

Create `hooks/use-auth.ts`:

```typescript
'use client';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  google_id: string;
  restaurant_id?: string;
  role: 'owner' | 'admin' | 'staff';
  is_active: boolean;
}

interface UseAuthReturn {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  signIn: () => void;
  signOut: () => void;
  isAuthenticated: boolean;
  hasRestaurant: boolean;
  isOwner: boolean;
}

export function useAuth(): UseAuthReturn {
  const { data: session, status, error } = useSession();
  const router = useRouter();

  const user = session?.user as AuthUser | null;
  const loading = status === 'loading';
  const isAuthenticated = status === 'authenticated';
  const hasRestaurant = !!user?.restaurant_id;
  const isOwner = user?.role === 'owner';

  const signIn = () => {
    router.push('/signup');
  };

  const signOut = async () => {
    await router.push('/api/auth/signout');
  };

  return {
    user,
    loading,
    error: error?.message || null,
    signIn,
    signOut,
    isAuthenticated,
    hasRestaurant,
    isOwner,
  };
}
```

### **Step 7: Create Google Sign-In Button Component**

Create `components/auth/GoogleSignInButton.tsx`:

```typescript
'use client';
import { signIn } from 'next-auth/react';
import { useState } from 'react';

interface GoogleSignInButtonProps {
  className?: string;
  text?: string;
  disabled?: boolean;
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export function GoogleSignInButton({
  className = '',
  text = 'Continue with Google',
  disabled = false,
  onSuccess,
  onError,
}: GoogleSignInButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);

    try {
      await signIn('google', {
        callbackUrl: '/plans',
        redirect: true,
      });

      onSuccess?.();
    } catch (error) {
      console.error('Google sign in error:', error);
      onError?.(error instanceof Error ? error.message : 'Failed to sign in with Google');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleGoogleSignIn}
      disabled={disabled || loading}
      className={`
        flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-sm transition-all duration-200 hover:bg-gray-50 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white disabled:hover:shadow-sm
        ${className}
      `}
    >
      {loading ? (
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-primary-600"></div>
      ) : (
        <>
          <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133l3.2 2.48c1.867-1.777 3.173-4.387 3.173-7.5 0-.574-.05-1.34-.12-2.226h-8.306z"
            />
            <path
              fill="currentColor"
              d="M5.252 12.246c0-.528.047-1.066.12-1.614L3.12 9.5c-.64 1.307-1 2.76-1 4.32 0 1.613.36 3.027 1 4.32l1.234-.968c.12-.514.12-1.034.12-1.586z"
            />
            <path
              fill="currentColor"
              d="M12.48 14.567c-2.933 0-5.433-1.973-6.32-4.64H3.12v3.2c1.773 3.494 5.387 5.893 9.36 5.893 2.6 0 5.067-.867 6.887-2.307l-3.2-2.48c-.933.667-2.133 1.067-3.747 1.067z"
            />
          </svg>
          <span>{text}</span>
        </>
      )}
    </button>
  );
}
```

### **Step 8: Update Root Layout**

Update `app/layout.tsx` (if using App Router) or `pages/_app.tsx` (if using Pages Router):

**For Pages Router (`pages/_app.tsx`):**
```typescript
import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import { AuthProvider } from '@/components/AuthProvider';
import { Toaster } from 'react-hot-toast';

export default function App({ Component, pageProps: AppProps }) {
  return (
    <AuthProvider>
      <Component {...pageProps} />
      <Toaster position="top-right" />
    </AuthProvider>
  );
}
```

### **Step 9: Create Utility Functions for Authentication**

Create `lib/auth-helpers.ts`:

```typescript
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../pages/api/auth/[...nextauth]';
import { supabaseAdmin } from './supabase';

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return null;
  }

  try {
    const { data: user } = await supabaseAdmin
      .from('users')
      .select('*, restaurants(*)')
      .eq('email', session.user.email)
      .single();

    return user;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

export async function requireAuth() {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error('Authentication required');
  }

  if (!user.is_active) {
    throw new Error('Account is inactive');
  }

  return user;
}

export async function requireRestaurantOwner() {
  const user = await requireAuth();

  if (user.role !== 'owner') {
    throw new Error('Restaurant owner access required');
  }

  if (!user.restaurant_id) {
    throw new Error('Restaurant account required');
  }

  return user;
}

export function isUserAuthorized(user: any, requiredRole: 'owner' | 'admin' | 'staff'): boolean {
  if (!user || !user.is_active) {
    return false;
  }

  const roleHierarchy = {
    'staff': 1,
    'admin': 2,
    'owner': 3,
  };

  return roleHierarchy[user.role] >= roleHierarchy[requiredRole];
}
```

### **Step 10: Create Error Page**

Create `pages/auth/error.tsx`:

```typescript
'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/router';

const errorMessages: Record<string, string> = {
  Configuration: 'There is a problem with the server configuration.',
  AccessDenied: 'You do not have permission to sign in.',
  Verification: 'The verification token has expired or has already been used.',
  Default: 'An error occurred during authentication.',
  OAuthSignin: 'Error in constructing an authorization URL.',
  OAuthCallback: 'Error in handling the response from an OAuth provider.',
  OAuthCreateAccount: 'Could not create user account.',
  EmailCreateAccount: 'Could not create user account.',
  Callback: 'Error in the OAuth callback.',
  OAuthAccountNotLinked: 'Email already exists with different provider.',
  SessionRequired: 'Please sign in to access this page.',
};

export default function AuthError() {
  const router = useRouter();
  const error = router.query.error as string;

  const errorMessage = errorMessages[error] || errorMessages.Default;

  useEffect(() => {
    // Auto-redirect after 5 seconds
    const timer = setTimeout(() => {
      router.push('/signup');
    }, 5000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
              <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Authentication Error
            </h2>
            <p className="text-gray-600 mb-6">
              {errorMessage}
            </p>
            <p className="text-sm text-gray-500 mb-4">
              You will be redirected to the sign-in page automatically.
            </p>
            <button
              onClick={() => router.push('/signup')}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Go to Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
```

### **Step 11: Test Authentication**

Create a simple test page to verify authentication works:

Create `pages/test-auth.tsx`:

```typescript
'use client';
import { useAuth } from '@/hooks/use-auth';

export default function TestAuth() {
  const { user, loading, isAuthenticated, hasRestaurant, isOwner } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Authentication Test</h1>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Auth Status</h2>
          <div className="space-y-2">
            <p><strong>Loading:</strong> {loading ? 'Yes' : 'No'}</p>
            <p><strong>Authenticated:</strong> {isAuthenticated ? 'Yes' : 'No'}</p>
            <p><strong>Has Restaurant:</strong> {hasRestaurant ? 'Yes' : 'No'}</p>
            <p><strong>Is Owner:</strong> {isOwner ? 'Yes' : 'No'}</p>
          </div>
        </div>

        {user && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">User Information</h2>
            <div className="space-y-2">
              <p><strong>ID:</strong> {user.id}</p>
              <p><strong>Name:</strong> {user.name}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Role:</strong> {user.role}</p>
              <p><strong>Restaurant ID:</strong> {user.restaurant_id || 'None'}</p>
              <p><strong>Google ID:</strong> {user.google_id}</p>
              <p><strong>Active:</strong> {user.is_active ? 'Yes' : 'No'}</p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Actions</h2>
          <div className="space-x-4">
            {isAuthenticated ? (
              <button
                onClick={() => window.location.href = '/api/auth/signout'}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Sign Out
              </button>
            ) : (
              <button
                onClick={() => window.location.href = '/signup'}
                className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
```

### **Step 12: Install Additional Dependencies**

```bash
npm install react-hot-toast
npm install @types/react-hot-toast
```

---

## ✅ **Day 5-6 Completion Checklist**

### **Authentication Setup Verification:**
- [ ] Google Cloud Console project created
- [ ] Google+ API enabled
- [ ] OAuth 2.0 credentials created
- [ ] Environment variables configured correctly
- [ ] NextAuth configuration created and working
- [ ] Auth Provider integrated
- [ ] Custom auth hooks implemented
- [ ] Google Sign-In component created
- [ ] Error handling implemented
- [ ] Test authentication page working

### **Testing Your Authentication:**

1. **Start your development server**:
   ```bash
   npm run dev
   ```

2. **Test the authentication flow**:
   - Go to http://localhost:3000/test-auth
   - Click "Sign In"
   - Complete Google OAuth flow
   - Verify user information appears correctly
   - Test sign out functionality

3. **Check database integration**:
   - Go to your Supabase Table Editor
   - Check the `users` table for your new user record
   - Verify all fields are populated correctly

### **Expected Results:**
- ✅ Google OAuth flow completes successfully
- ✅ User is created in the database
- ✅ Session persists across page refreshes
- ✅ User information is available in components
- ✅ Sign out works correctly
- ✅ Error handling works for failed authentication

### **Common Issues and Solutions:**

1. **Google OAuth redirect error**:
   - Ensure redirect URI matches exactly: `http://localhost:3000/api/auth/callback/google`
   - Check that your Client ID and Secret are correct

2. **Database user creation error**:
   - Verify Supabase credentials are correct
   - Check RLS policies aren't blocking user creation
   - Ensure all required fields are provided

3. **Session not persisting**:
   - Check NEXTAUTH_SECRET is set correctly
   - Verify cookie settings in your browser
   - Ensure NextAuth configuration is correct

### **Next Step:**
Once all authentication features are working correctly, proceed to **Day 7-10: Restaurant Signup and Plan Selection Pages**.

---

## 🔧 **Authentication Test**

To verify everything is working:

1. **Visit**: http://localhost:3000/test-auth
2. **Click "Sign In"** and complete Google OAuth
3. **Verify**: You see your user information
4. **Test**: Sign out and sign back in
5. **Check**: Your user record appears in Supabase users table

**If all authentication features work correctly, you're ready for the next phase!** 🎉

**Ready to build the restaurant signup and plan selection pages next?** 🏪