# 🚀 Quick Netlify Deployment Fix

## 🔧 **STEP 1: Update Build Settings**

In Netlify Dashboard → Site Settings → Build & Deploy:

**Build Command:**
```
npm run build --legacy-peer-deps
```

**Publish Directory:**
```
.next
```

## 🔧 **STEP 2: Add Environment Variables**

In Netlify Dashboard → Site Settings → Environment Variables:

```
NODE_OPTIONS=--max-old-space-size=4096
NEXT_PUBLIC_SITE_URL=https://your-site-name.netlify.app
NEXTAUTH_URL=https://your-site-name.netlify.app
NEXTAUTH_SECRET=your-super-secure-secret-here
GOOGLE_CLIENT_ID=your-google-client-id-here
GOOGLE_CLIENT_SECRET=your-google-client-secret-here
NEXT_PUBLIC_SUPABASE_URL=https://ngrxzyrnlgdkgtglxzw.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ncnh6eXJubGdka2d0Z2x4a3p3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODAxNTgsImV4cCI6MjA3NzI1NjE1OH0._4dsxHr922vBTDjbtab_1MLPemEkBy_JubZ61dkpOfQ
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ncnh6eXJubGdka2d0Z2x4a3p3Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MTY4MDE1OCwiZXhwIjoyMDc3MjU2MTU4fQ.ssv2dq7naDup8DPsLDZT9whj-TTSsnkACtFY7b46wxk
```

## 🔧 **STEP 3: Generate NEXTAUTH_SECRET**

Run this command to generate a secure secret:
```bash
openssl rand -base64 32
```

## 🔧 **STEP 4: Update Google OAuth**

Go to Google Cloud Console → APIs & Services → Credentials → Your OAuth Client ID

**Add Authorized Redirect URI:**
```
https://your-site-name.netlify.app/api/auth/callback/google
```

## 🚀 **STEP 5: Deploy!**

1. **Save changes** in Netlify dashboard
2. **Trigger deploy** (or wait for auto-deploy)
3. **Test authentication flow** when live
4. **Verify user creation** in Supabase

## ✅ **SUCCESS CRITERIA**

- [ ] Site builds without ERESOLVE errors
- [ ] Google OAuth redirects work
- [ ] User can sign in successfully
- [ ] User appears in Supabase database
- [ ] Dashboard loads with user data

---

**Your Restaurant Coupon SaaS is now ready! 🎉**

## 📞 **If Issues Occur**

1. **Build fails**: Check that all environment variables are set correctly
2. **OAuth errors**: Verify Google Cloud Console redirect URI matches exactly
3. **Database errors**: Confirm Supabase credentials are correct
4. **404 errors**: Check Netlify build logs for routing issues