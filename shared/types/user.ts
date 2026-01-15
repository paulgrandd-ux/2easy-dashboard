export interface User {
  id: string
  email: string
  created_at: string
  updated_at: string
}

export interface UserProfile {
  id: string
  user_id: string
  first_name?: string
  last_name?: string
  phone?: string
  avatar_url?: string
  preferences?: UserPreferences
}

export interface UserPreferences {
  currency: string
  language: string
  notifications_enabled: boolean
  email_reports: boolean
  report_frequency: 'weekly' | 'monthly'
}
