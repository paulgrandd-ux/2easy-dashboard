import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

// Test database connection
export const testDatabaseConnection = async () => {
  try {
    const { error } = await supabase.from('properties').select('count').limit(1)
    if (error && error.code !== 'PGRST116') { // PGRST116 = table not found (which is ok during setup)
      throw error
    }
    return true
  } catch (error) {
    console.error('Database connection error:', error)
    return false
  }
}
