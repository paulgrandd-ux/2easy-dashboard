export interface ApiResponse<T = any> {
  status: 'success' | 'error'
  data?: T
  message?: string
  error?: {
    code: string
    message: string
    details?: any
  }
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    total_pages: number
  }
}

export interface ApiError {
  status: 'error'
  message: string
  code?: string
  statusCode: number
}

export type SortOrder = 'asc' | 'desc'

export interface ListQueryParams {
  page?: number
  limit?: number
  sort_by?: string
  sort_order?: SortOrder
  search?: string
}

export interface PropertyFilters extends ListQueryParams {
  property_type?: string
  is_rented?: boolean
  min_value?: number
  max_value?: number
  postal_code?: string
}
