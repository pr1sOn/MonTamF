import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://replace-me-with-your-project.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'replace_me'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Global database types mapping to our SQL schema
export type Shop = {
  id: string
  company_name: string
  owner_name: string
  email: string
  revenue_range: string
  status: 'pending' | 'active' | 'paused'
  created_at: string
}

export type Booking = {
  id: string
  prospect_name: string
  shop_name: string
  email: string
  booked_date: string
  booked_time: string
  status: 'scheduled' | 'completed'
  created_at: string
}
