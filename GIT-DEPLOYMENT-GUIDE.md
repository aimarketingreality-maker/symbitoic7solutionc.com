# Git & Netlify Deployment Guide

## 🚀 Quick Deploy to Netlify via Git

### Step 1: Push to GitHub (or GitLab/Bitbucket)

**Option A: Create New GitHub Repository**
```bash
# Create a new repository on GitHub first, then:
git remote add origin https://github.com/YOUR_USERNAME/restaurant-coupon-saas.git
git branch -M main
git push -u origin main
```

**Option B: Use GitHub CLI**
```bash
# Install GitHub CLI if not already installed
gh auth login

# Create and push repository
gh repo create restaurant-coupon-saas --public --source=. --remote=origin --push
```

### Step 2: Connect to Netlify

1. **Go to Netlify**: https://app.netlify.com/
2. **Click "Add new site"** → **"Import an existing project"**
3. **Connect to GitHub** (or GitLab/Bitbucket)
4. **Select your repository**: `restaurant-coupon-saas`

### Step 3: Configure Build Settings

```
Build command: npm run build
Publish directory: .next
```

### Step 4: Add Environment Variables

In Netlify dashboard → **Site settings** → **Environment variables**, add:

```
NEXT_PUBLIC_SITE_URL=https://your-site-name.netlify.app
NEXTAUTH_URL=https://your-site-name.netlify.app
NEXTAUTH_SECRET=your-super-secure-secret-here
GOOGLE_CLIENT_ID=your-google-client-id-here
GOOGLE_CLIENT_SECRET=your-google-client-secret-here
NEXT_PUBLIC_SUPABASE_URL=https://ngrxzyrnlgdkgtglxkzw.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Step 5: Deploy and Test

1. **Click "Deploy site"**
2. **Wait for build to complete** (usually 1-2 minutes)
3. **Visit your deployed URL**
4. **Test Google authentication**
5. **Verify user creation in Supabase**

## 🔧 Pre-Deployment Checklist

### ✅ Google Cloud Console
- [ ] Add production URL to OAuth redirect URIs
- [ ] Format: `https://your-site-name.netlify.app/api/auth/callback/google`

### ✅ Generate NextAuth Secret
```bash
openssl rand -base64 32
```

### ✅ Environment Variables
- [ ] All secrets added to Netlify
- [ ] No sensitive data in code
- [ ] `.env.local` not committed (already handled by .gitignore)

## 🧪 Post-Deployment Testing

1. **Authentication Flow**
   - [ ] Sign in with Google works
   - [ ] User created in Supabase
   - [ ] Redirect to dashboard successful

2. **Dashboard Features**
   - [ ] User profile displays correctly
   - [ ] Sign-out functionality works
   - [ ] Session persistence works

3. **Database Integration**
   - [ ] New users appear in Supabase `users` table
   - [ ] User roles assigned correctly (`staff`)

## 🎯 Next Steps After Deployment

Once deployed and tested:
1. **Share the URL** with stakeholders
2. **Monitor build logs** for any issues
3. **Set up custom domain** (optional)
4. **Ready for Phase 2** development

## 🔍 Troubleshooting

### Common Issues & Solutions

**Issue: `redirect_uri_mismatch`**
- Solution: Add exact Netlify URL to Google Cloud Console OAuth settings

**Issue: Build fails**
- Check Netlify build logs
- Verify all environment variables are set
- Ensure package.json has correct build script

**Issue: Authentication not working**
- Verify NEXTAUTH_SECRET is set
- Check Google OAuth configuration
- Ensure all required environment variables are present

**Issue: Database connection errors**
- Verify Supabase credentials
- Check network policies in Supabase
- Ensure correct Supabase project URL

## 📊 Deployment Success Metrics

✅ **Build Status**: Should show "Published"
✅ **Live URL**: Accessible at `https://your-site-name.netlify.app`
✅ **Authentication**: Google OAuth working
✅ **Database**: Users creating in Supabase
✅ **Dashboard**: Loading with user data

---

**Your Restaurant Coupon SaaS is now live! 🎉**

Ready for Phase 2: QR Code Generation & Coupon Management