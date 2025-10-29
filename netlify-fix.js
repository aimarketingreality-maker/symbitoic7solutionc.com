#!/usr/bin/env node

/**
 * Netlify Deployment Fix Script
 *
 * This script helps you quickly fix common Netlify deployment issues
 * by providing the correct configuration values.
 */

const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🚀 Restaurant Coupon SaaS - Netlify Deployment Fix');
console.log('==================================================');
console.log('');
console.log('This script will help you fix the deployment issues by providing:');
console.log('1. The correct build command with --legacy-peer-deps');
console.log('2. All required environment variables');
console.log('3. Configuration for your OAuth setup');
console.log('');

console.log('📋 NETLIFY CONFIGURATION');
console.log('======================');
console.log('');
console.log('BUILD COMMAND (copy this to Netlify build settings):');
console.log('npm run build --legacy-peer-deps');
console.log('');
console.log('PUBLISH DIRECTORY:');
console.log('.next');
console.log('');

console.log('🔧 ENVIRONMENT VARIABLES (add these to Netlify):');
console.log('=========================================');
console.log('');

const envVars = [
  'NODE_OPTIONS=--max-old-space-size=4096',
  'NEXT_PUBLIC_SITE_URL=https://your-site-name.netlify.app',
  'NEXTAUTH_URL=https://your-site-name.netlify.app',
  'NEXTAUTH_SECRET=your-super-secure-secret-key-here',
  'GOOGLE_CLIENT_ID=your-google-client-id-here',
  'GOOGLE_CLIENT_SECRET=your-google-client-secret-here',
  'NEXT_PUBLIC_SUPABASE_URL=https://ngrxzyrnlgdkgtglxkzw.supabase.co',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ncnh6eXJubGdka2d0Z2x4a3p3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODAxNTgsImV4cCI6MjA3NzI1NjE1OH0._4dsxHr922vBTDjbtab_1MLPemEkBy_JubZ61dkpOfQ',
  'SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ncnh6eXJubGdka2d0Z2x4a3p3Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MTY4MDE1OCwiZXhwIjoyMDc3MjU2MTU4fQ.ssv2dq7naDup8DPsLDZT9whj-TTSsnkACtFY7b46wxk'
];

envVars.forEach((envVar, index) => {
  console.log(`${index + 1}. ${envVar}`);
});

console.log('');
console.log('🌐 POST-DEPLOYMENT STEPS');
console.log('=======================');
console.log('1. Deploy the site with the updated build command');
console.log('2. Test the authentication flow');
console.log('3. Update Google Cloud Console OAuth redirect URI:');
console.log('   https://your-site-name.netlify.app/api/auth/callback/google');
console.log('4. Verify user creation in Supabase');
console.log('');
console.log('✅ READY FOR NETLIFY DEPLOYMENT!');
console.log('');
console.log('The --legacy-peer-deps flag will resolve the ERESOLVE dependency error.');
console.log('The increased Node memory will help with larger builds.');
console.log('');

rl.question('Press Enter to exit...', () => {
  rl.close();
  console.log('🎉 Good luck with your deployment!');
  process.exit(0);
});