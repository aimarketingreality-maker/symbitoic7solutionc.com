# Netlify Deployment Guide

## Pre-Deployment Steps

### 1. Update Google Cloud Console OAuth

1. **Go to Google Cloud Console**: https://console.cloud.google.com/
2. **Select your project**: `restaurant-coupon-saas`
3. **Navigate to**: APIs & Services → Credentials
4. **Click your OAuth 2.0 Client ID**
5. **Add new Authorized redirect URI**: `https://your-netlify-site.netlify.app/api/auth/callback/google`
6. **Save changes**

### 2. Generate Production NextAuth Secret

Run this command to generate a secure secret:
```bash
openssl rand -base64 32
```

### 3. Deploy to Netlify

**Option A: Using Netlify CLI**
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Deploy
netlify deploy --prod --dir=.next
```

**Option B: Using Git Integration**
1. Push your code to GitHub/GitLab/Bitbucket
2. Connect your repository to Netlify
3. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `.next`
   - Environment variables: Add production values

### 4. Configure Netlify Environment Variables

In your Netlify dashboard, add these environment variables:

```
NEXT_PUBLIC_SITE_URL=https://your-netlify-site.netlify.app
NEXTAUTH_URL=https://your-netlify-site.netlify.app
NEXTAUTH_SECRET=your-generated-secret-here
GOOGLE_CLIENT_ID=your-google-client-id-here
GOOGLE_CLIENT_SECRET=your-google-client-secret-here
NEXT_PUBLIC_SUPABASE_URL=https://ngrxzyrnlgdkgtglxkzw.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 5. Test Production Authentication

1. Visit your deployed site
2. Try signing in with Google
3. Verify user creation in Supabase
4. Test dashboard access

## Troubleshooting

### Common Issues

1. **Redirect URI Mismatch**: Ensure the exact URL is added to Google Cloud Console
2. **NextAuth Secret Missing**: Generate and add a production secret
3. **Environment Variables**: Double-check all variables are set in Netlify
4. **Build Errors**: Check that Next.js export configuration is correct

### Debug Steps

1. Check Netlify build logs
2. Verify environment variables in Netlify dashboard
3. Test Google OAuth configuration
4. Check browser console for JavaScript errors

## Post-Deployment

1. ✅ Test complete authentication flow
2. ✅ Verify database user creation
3. ✅ Test sign-out functionality
4. ✅ Check dashboard access
5. ✅ Monitor for any runtime errors

## Next Steps

Phase 1 is now complete! Ready for Phase 2: QR Code Generation & Coupon Management.