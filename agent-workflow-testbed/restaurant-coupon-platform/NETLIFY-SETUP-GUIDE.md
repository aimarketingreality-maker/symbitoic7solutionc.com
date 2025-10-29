# Netlify Setup Guide for Restaurant Coupon Platform

## 🌐 **Netlify Deployment Setup**

### **Step 1: Configure Next.js for Netlify**

#### **1. Update Package.json Scripts**
Add Netlify build commands to your `package.json`:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "export": "next export",
    "type-check": "tsc --noEmit",
    "netlify-build": "next build",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "playwright:install": "playwright install"
  }
}
```

#### **2. Create Netlify Configuration**

Create `netlify.toml` in your project root:

```toml
[build]
  command = "npm run netlify-build"
  publish = "out"

[build.environment]
  NEXTAUTH_URL = "https://your-site-name.netlify.app"
  NEXTAUTH_SECRET = "your_nextauth_secret_here"

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/:splat"
  status = 200

[[redirects]]
  from = "/_next/*"
  to = "/_next/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/_next/static/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"

[[headers]]
  for = "/api/*"
  [headers.values]
    Cache-Control = "no-cache, no-store, must-revalidate"
```

#### **3. Update Next.js Configuration for Static Export**

Update `next.config.js`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // Required for static export with API routes
  reactStrictMode: true,
  swcMinify: true,
  // Environment variables
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
};

module.exports = nextConfig;
```

### **Step 2: Set Up Google OAuth for Netlify**

#### **1. Create Google OAuth Credentials**

1. **Go to [Google Cloud Console](https://console.cloud.google.com/)**
2. **Create a new project**: "Restaurant Coupon Platform"
3. **Enable Google+ API**:
   - Go to "APIs & Services" → "Library"
   - Search for "Google+ API" and enable it
4. **Create OAuth 2.0 credentials**:
   - Go to "APIs & Services" → "Credentials"
   - Click "CREATE CREDENTIALS" → "OAuth client ID"
   - If prompted, configure consent screen:
     - Application type: "Web application"
     - Name: "Restaurant Coupon Platform Netlify"
     - Authorized JavaScript origins: `https://your-site-name.netlify.app`
     - Authorized redirect URIs: `https://your-site-name.netlify.app/api/auth/callback/google`
   - Click "CREATE"

5. **Save your credentials**:
   - Copy the **Client ID** and **Client Secret**

#### **2. Set Up Environment Variables in Netlify**

There are two ways to set environment variables in Netlify:

**Option A: Using Netlify UI**
1. Go to your Netlify dashboard
2. Select your site
3. Go to "Site settings" → "Environment variables"
4. Add these variables:

```
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
NEXTAUTH_URL=https://your-site-name.netlify.app
NEXTAUTH_SECRET=your_nextauth_secret_here
SUPABASE_URL=https://ngrxzyrnlgdkgtglxkzw.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

**Option B: Using Netlify CLI**
1. Create `.env.production` in your project root:
```env
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
NEXTAUTH_URL=https://your-site-name.netlify.app
NEXTAUTH_SECRET=your_nextauth_secret_here
NEXT_PUBLIC_SUPABASE_URL=https://ngrxzyrnlgdkgtglxkzw.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

2. Deploy with environment variables:
```bash
netlify env:set GOOGLE_CLIENT_ID your_google_client_id_here
netlify env:set GOOGLE_CLIENT_SECRET your_google_client_secret_here
netlify env:set NEXTAUTH_URL https://your-site-name.netlify.app
netlify env:set NEXTAUTH_SECRET your_nextauth_secret_here
netlify env:set NEXT_PUBLIC_SUPABASE_URL https://ngrxzyrnlgdkgtglxkzw.supabase.co
netlify env:set NEXT_PUBLIC_SUPABASE_ANON_KEY your_supabase_anon_key_here
```

### **Step 3: Create Netlify Functions for Authentication**

#### **1. Install Netlify CLI**
```bash
npm install -g netlify-cli
```

#### **2. Create Functions Directory**
```bash
mkdir -p netlify/functions
```

#### **3. Create Auth Function**

Create `netlify/functions/api/auth/[...nextauth].js`:

```javascript
const { NextAuth } = require('next-auth');
const GoogleProvider = require('next-auth/providers/google');
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// Helper function to get Supabase admin client
const getSupabaseAdmin = () => {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return createClient(supabaseUrl, serviceRoleKey);
};

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { nextauth } = req.query;

    // NextAuth configuration
    const authOptions = {
      providers: [
        GoogleProvider({
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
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
        async signIn({ user, account }) {
          if (account?.provider === 'google') {
            try {
              const supabaseAdmin = getSupabaseAdmin();

              // Check if user exists
              const { data: existingUser } = await supabaseAdmin
                .from('users')
                .select('*')
                .eq('google_id', user.id)
                .single();

              if (!existingUser) {
                // Create new user
                const { data: newUser, error: createError } = await supabaseAdmin
                  .from('users')
                  .insert({
                    email: user.email,
                    name: user.name,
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
                // Update existing user
                await supabaseAdmin
                  .from('users')
                  .update({
                    last_login: new Date().toISOString(),
                    avatar_url: user.image || existingUser.avatar_url,
                    name: user.name || existingUser.name,
                  })
                  .eq('id', existingUser.id);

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
        async jwt({ token, user }) {
          if (account && user) {
            try {
              const supabaseAdmin = getSupabaseAdmin();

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
        newUser: '/plans',
      },
    };

    // Create NextAuth instance with our options
    const nextAuthHandler = NextAuth(authOptions);

    // Call NextAuth with the request and response
    return await nextAuthHandler(req, res);
  } catch (error) {
    console.error('Auth function error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
```

### **Step 4: Update Local Environment Variables**

Update your `.env.local` for local development:

```env
# Google OAuth (for local development)
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# NextAuth (for local development)
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret_here

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://ngrxzyrnlgdkgtglxkzw.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

# Netlify (for deployment)
NEXTAUTH_URL=https://your-site-name.netlify.app
```

### **Step 5: Deploy to Netlify**

#### **1. Initialize Netlify Site**
```bash
# Login to Netlify
netlify login

# Initialize your site
netlify init
```

#### **2. Deploy Your Site**
```bash
# Deploy to Netlify
netlify deploy --prod --dir=out
```

#### **3. Set Up Custom Domain (Optional)**
```bash
# Add custom domain
netlify domains:add yourdomain.com
```

### **Step 6: Test Authentication on Netlify**

#### **1. Test Local Development**
```bash
npm run dev
```
- Go to http://localhost:3000
- Test Google OAuth flow
- Verify user creation in Supabase

#### **2. Test Production Deployment**
- Go to your Netlify site URL
- Test Google OAuth flow
- Verify user creation in Supabase
- Check browser console for any errors

### **Step 7: Monitor and Debug**

#### **Netlify Functions Logs**
```bash
# View function logs
netlify functions:logs
```

#### **Browser Console**
- Check for authentication errors
- Verify environment variables are loaded
- Monitor network requests to auth endpoints

---

## ✅ **Netlify Setup Completion Checklist**

### **Configuration Verification:**
- [ ] Next.js configured for static export
- [ ] Netlify configuration created
- [ ] Google OAuth credentials created
- [ ] Environment variables set in Netlify
- [ ] Netlify functions created for auth
- [ ] Local environment configured
- [ ] Site deployed to Netlify
- [ ] Custom domain configured (if applicable)

### **Testing Verification:**
- [ ] Local development works with authentication
- [ ] Production authentication works on Netlify
- [ ] Users are created in Supabase database
- [ ] Sessions persist correctly
- [ ] Error handling works properly

### **Common Issues and Solutions:**

1. **OAuth redirect URI mismatch**:
   - Ensure redirect URI matches exactly: `https://your-site-name.netlify.app/api/auth/callback/google`
   - Check for trailing slashes

2. **Environment variables not loading**:
   - Verify variable names match exactly
   - Use Netlify CLI to check variables: `netlify env:list`
   - Restart functions after changing variables

3. **Static export issues**:
   - Check if all API routes are handled by Netlify functions
   - Ensure images are unoptimized in next.config.js
   - Verify build outputs to `out` directory

4. **CORS issues**:
   - Ensure proper CORS headers in Netlify functions
   - Check Netlify redirects configuration

---

## 🚀 **Netlify Benefits**

### **Advantages of Netlify Deployment:**
- **Automatic HTTPS** - SSL certificates included
- **Global CDN** - Fast loading worldwide
- **Serverless Functions** - API routes without server management
- **Continuous Deployment** - Automatic deploys on git push
- **Environment Management** - Secure environment variable handling
- **Custom Domains** - Easy domain setup
- **Analytics** - Built-in site analytics
- **Forms** - Netlify Forms integration

### **Next.js + Netlify Integration:**
- **Static Site Generation** - Excellent performance
- **API Routes** - Handled by Netlify functions
- **Image Optimization** - Configured for static deployment
- **Environment Variables** - Secure management
- **Redirects** - Custom routing rules

---

## 🎯 **Ready to Deploy?**

Your Netlify setup is ready! Here's what to do next:

1. **Set up Google OAuth credentials** in Google Cloud Console
2. **Configure environment variables** in Netlify
3. **Deploy your site** to Netlify
4. **Test authentication** on both local and production
5. **Verify database integration** with Supabase

**Once deployed and tested, you'll have a fully working authentication system ready for restaurant owners to sign up and start using your platform!** 🎉

**Need help with any part of the Netlify setup or Google OAuth configuration?** 🤔