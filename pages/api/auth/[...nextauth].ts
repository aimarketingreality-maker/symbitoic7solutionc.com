import NextAuth from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export default NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    })
  ],
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async signIn({ user, account, profile }) {
      try {
        if (account?.provider === 'google') {
          // Check if user exists in our database
          const { data: existingUser } = await supabase
            .from('users')
            .select('*')
            .eq('email', user.email!)
            .single()

          // If user doesn't exist, create them
          if (!existingUser) {
            const { data: newUser, error } = await supabase
              .from('users')
              .insert([
                {
                  email: user.email,
                  name: user.name,
                  role: 'staff', // Default role (matching database enum)
                  created_at: new Date().toISOString(),
                  updated_at: new Date().toISOString()
                }
              ])
              .select()
              .single()

            if (error) {
              console.error('Error creating user:', error)
              return false
            }

            console.log('Created new user:', newUser)
          } else {
            // Update last login time
            await supabase
              .from('users')
              .update({
                updated_at: new Date().toISOString(),
                last_login: new Date().toISOString()
              })
              .eq('email', user.email!)
          }
        }
        return true
      } catch (error) {
        console.error('SignIn error:', error)
        return false
      }
    },
    async session({ session, token }) {
      // Add user info from database to session
      if (token.email) {
        const { data: user } = await supabase
          .from('users')
          .select('role, restaurant_id')
          .eq('email', token.email)
          .single()

        session.user.id = token.sub!
        session.user.role = user?.role || 'staff'
        session.user.restaurantId = user?.restaurant_id
      }
      return session
    },
    async jwt({ token, user }) {
      if (user) {
        token.email = user.email
      }
      return token
    }
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
  }
})