# API Documentation - 2easy Real Estate Dashboard

## Overview

The 2easy Real Estate Dashboard API is a RESTful API built with Node.js and Express. It provides endpoints for managing properties, retrieving valuations, market insights, financial metrics, and more.

**Base URL:** `https://api.2easy.com/api/v1`

**Authentication:** JWT Bearer token

**Response Format:** JSON

## Table of Contents

1. [Authentication](#authentication)
2. [Properties](#properties)
3. [Valuations](#valuations)
4. [Rental Metrics](#rental-metrics)
5. [Market Insights](#market-insights)
6. [Financial Metrics](#financial-metrics)
7. [Health Scores](#health-scores)
8. [Portfolio](#portfolio)
9. [Insights & Recommendations](#insights--recommendations)
10. [Error Handling](#error-handling)
11. [Rate Limiting](#rate-limiting)
12. [Changelog](#changelog)

---

## Authentication

### POST /auth/signup

Create a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "full_name": "John Doe"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "full_name": "John Doe",
      "created_at": "2024-01-15T10:30:00Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Errors:**
- `400 Bad Request` - Invalid input (weak password, invalid email)
- `409 Conflict` - Email already registered

---

### POST /auth/login

Authenticate and receive JWT token.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "full_name": "John Doe"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Errors:**
- `401 Unauthorized` - Invalid credentials
- `429 Too Many Requests` - Rate limit exceeded

---

### POST /auth/logout

Invalidate current session.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### GET /auth/me

Get current user profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "John Doe",
    "created_at": "2024-01-15T10:30:00Z",
    "properties_count": 3
  }
}
```

---

## Properties

### GET /properties

List all properties owned by authenticated user.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (number, default: 1) - Page number
- `limit` (number, default: 10, max: 100) - Items per page
- `sort` (string) - Sort field (created_at, usable_area_sqm, purchase_price)
- `order` (string) - Sort order (asc, desc)
- `property_type` (string) - Filter by type (apartment, house, commercial)
- `is_rented` (boolean) - Filter by rental status

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "properties": [
      {
        "id": "uuid",
        "user_id": "uuid",
        "address": {
          "street": "123 Main St",
          "city": "Berlin",
          "postal_code": "10115",
          "country": "Germany"
        },
        "property_type": "apartment",
        "bedrooms": 2,
        "bathrooms": 1,
        "usable_area_sqm": 75,
        "construction_year": 2010,
        "purchase_price": 300000,
        "purchase_date": "2020-06-15",
        "is_rented": true,
        "monthly_rent": 1500,
        "created_at": "2024-01-15T10:30:00Z",
        "updated_at": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 3,
      "total_pages": 1
    }
  }
}
```

---

### GET /properties/:id

Get a specific property by ID.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "address": {
      "street": "123 Main St",
      "city": "Berlin",
      "postal_code": "10115",
      "country": "Germany"
    },
    "property_type": "apartment",
    "bedrooms": 2,
    "bathrooms": 1,
    "usable_area_sqm": 75,
    "construction_year": 2010,
    "purchase_price": 300000,
    "purchase_date": "2020-06-15",
    "is_rented": true,
    "monthly_rent": 1500,
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-15T10:30:00Z"
  }
}
```

**Errors:**
- `404 Not Found` - Property not found or unauthorized

---

### POST /properties

Create a new property.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "address": {
    "street": "123 Main St",
    "city": "Berlin",
    "postal_code": "10115",
    "country": "Germany"
  },
  "property_type": "apartment",
  "bedrooms": 2,
  "bathrooms": 1,
  "usable_area_sqm": 75,
  "construction_year": 2010,
  "purchase_price": 300000,
  "purchase_date": "2020-06-15",
  "is_rented": true,
  "monthly_rent": 1500
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "address": { ... },
    "property_type": "apartment",
    ...
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

**Errors:**
- `400 Bad Request` - Invalid input data
- `422 Unprocessable Entity` - Validation errors

---

### PATCH /properties/:id

Update an existing property.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:** (partial update supported)
```json
{
  "monthly_rent": 1600,
  "is_rented": true
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    ...
    "monthly_rent": 1600,
    "updated_at": "2024-01-16T14:20:00Z"
  }
}
```

**Errors:**
- `404 Not Found` - Property not found
- `403 Forbidden` - Not authorized to update

---

### DELETE /properties/:id

Delete a property.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Property deleted successfully"
}
```

**Errors:**
- `404 Not Found` - Property not found
- `403 Forbidden` - Not authorized to delete

---

## Valuations

### GET /properties/:id/valuation

Get current valuation for a property.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "property_id": "uuid",
    "estimated_value": 320000,
    "valuation_date": "2024-01-15",
    "price_per_sqm": 4267,
    "neighborhood_avg_price_per_sqm": 4000,
    "appreciation_percent": 6.7,
    "data_source": "mock",
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

---

### GET /properties/:id/valuation/history

Get historical valuation data.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `months` (number, default: 12) - Number of months of history

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "valuations": [
      {
        "date": "2024-01-15",
        "estimated_value": 320000,
        "price_per_sqm": 4267,
        "neighborhood_avg": 4000
      },
      {
        "date": "2023-12-15",
        "estimated_value": 315000,
        "price_per_sqm": 4200,
        "neighborhood_avg": 3950
      }
    ]
  }
}
```

---

### GET /properties/:id/valuation/comparables

Get comparable properties for valuation comparison.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "comparables": [
      {
        "id": "anonymous-1",
        "property_type": "apartment",
        "usable_area_sqm": 72,
        "bedrooms": 2,
        "construction_year": 2008,
        "estimated_value": 310000,
        "price_per_sqm": 4306,
        "distance_km": 0.5
      }
    ]
  }
}
```

---

## Rental Metrics

### GET /properties/:id/rental-metrics

Get rental performance metrics.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "property_id": "uuid",
    "suggested_min_rent": 1400,
    "suggested_avg_rent": 1550,
    "suggested_max_rent": 1700,
    "rental_yield_percent": 5.8,
    "occupancy_rate_percent": 95,
    "avg_days_on_market": 14,
    "calculation_date": "2024-01-15"
  }
}
```

---

### GET /properties/:id/rental-metrics/trends

Get rental market trends over time.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `months` (number, default: 12) - Number of months

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "trends": [
      {
        "date": "2024-01-01",
        "avg_rent": 1550,
        "occupancy_rate": 95,
        "days_on_market": 14
      }
    ]
  }
}
```

---

## Market Insights

### GET /market-insights/:postal_code

Get market insights for a postal code.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "postal_code": "10115",
    "demand_level": "high",
    "rental_trend": [
      { "month": "2024-01", "avg_rent": 1550 },
      { "month": "2023-12", "avg_rent": 1520 }
    ],
    "competitive_properties_count": 23,
    "neighborhood_score": {
      "transit": 95,
      "schools": 85,
      "amenities": 90,
      "crime": 80
    },
    "data_date": "2024-01-15"
  }
}
```

---

## Financial Metrics

### GET /properties/:id/financial-metrics

Get financial performance metrics.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "property_id": "uuid",
    "monthly_cash_flow": 750,
    "annual_roi_percent": 5.8,
    "estimated_property_tax": 3000,
    "estimated_insurance": 800,
    "estimated_maintenance": 4500,
    "break_even_years": 17.2,
    "calculation_date": "2024-01-15"
  }
}
```

---

### GET /properties/:id/financial-metrics/breakdown

Get detailed expense breakdown.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "income": {
      "monthly_rent": 1500,
      "annual_rent": 18000
    },
    "expenses": {
      "property_tax": {
        "annual": 3000,
        "monthly": 250
      },
      "insurance": {
        "annual": 800,
        "monthly": 67
      },
      "maintenance": {
        "annual": 4500,
        "monthly": 375
      },
      "total_annual": 8300,
      "total_monthly": 692
    },
    "net_income": {
      "monthly": 808,
      "annual": 9700
    }
  }
}
```

---

## Health Scores

### GET /properties/:id/health-score

Get property health score.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "property_id": "uuid",
    "total_score": 82,
    "age_score": 18,
    "location_score": 22,
    "demand_score": 18,
    "appreciation_score": 16,
    "size_score": 8,
    "calculation_date": "2024-01-15"
  }
}
```

---

### GET /properties/:id/health-score/breakdown

Get detailed score breakdown.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "total_score": 82,
    "components": [
      {
        "category": "Building Age",
        "score": 18,
        "max_score": 20,
        "description": "Property is 14 years old"
      },
      {
        "category": "Location Desirability",
        "score": 22,
        "max_score": 25,
        "description": "Excellent neighborhood scores"
      }
    ]
  }
}
```

---

## Portfolio

### GET /portfolio/summary

Get portfolio-wide summary statistics.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "total_portfolio_value": 950000,
    "monthly_rental_income": 4200,
    "avg_occupancy_rate": 96,
    "total_annual_return_percent": 5.6,
    "diversification_score": 75,
    "property_count": 3,
    "calculation_date": "2024-01-15"
  }
}
```

---

### GET /portfolio/cash-flow-timeline

Get monthly cash flow across all properties.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `months` (number, default: 12) - Number of months

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "timeline": [
      {
        "month": "2024-01",
        "total_income": 4200,
        "total_expenses": 1800,
        "net_cash_flow": 2400,
        "by_property": [
          {
            "property_id": "uuid",
            "address": "123 Main St, Berlin",
            "income": 1500,
            "expenses": 650,
            "net": 850
          }
        ]
      }
    ]
  }
}
```

---

### GET /portfolio/map-data

Get geographic data for portfolio map.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "properties": [
      {
        "id": "uuid",
        "address": "123 Main St, Berlin 10115",
        "coordinates": {
          "lat": 52.5200,
          "lng": 13.4050
        },
        "estimated_value": 320000,
        "rental_yield": 5.8,
        "health_score": 82
      }
    ]
  }
}
```

---

## Insights & Recommendations

### GET /properties/:id/renovation-suggestions

Get renovation ROI suggestions.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "suggestions": [
      {
        "id": "uuid",
        "property_id": "uuid",
        "improvement_type": "kitchen",
        "estimated_cost": 18000,
        "estimated_value_increase": 25000,
        "roi_percent": 75,
        "priority_score": 9
      }
    ]
  }
}
```

---

### GET /properties/:id/rent-optimization

Get rent optimization suggestions.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "current_rent": 1500,
    "optimized_rent": 1650,
    "potential_increase": 150,
    "suggestions": [
      {
        "action": "Add parking space",
        "rent_increase": 100,
        "investment_required": 0,
        "feasibility": "high"
      }
    ]
  }
}
```

---

### GET /properties/:id/seasonal-insights

Get seasonal market insights.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "best_month_to_rent": "April",
    "best_month_to_sell": "May",
    "seasonal_data": [
      {
        "month": "January",
        "rental_activity_index": 65,
        "sale_activity_index": 50
      }
    ]
  }
}
```

---

## Error Handling

All errors follow a consistent format:

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ]
  }
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid request data |
| `UNAUTHORIZED` | 401 | Missing or invalid authentication |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource already exists |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |
| `SERVICE_UNAVAILABLE` | 503 | Service temporarily unavailable |

---

## Rate Limiting

**Limits:**
- **Authenticated requests:** 100 requests per 15 minutes per user
- **Unauthenticated requests:** 20 requests per 15 minutes per IP

**Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1705324800
```

**Rate Limit Exceeded Response:**
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Please try again later.",
    "retry_after": 300
  }
}
```

---

## Pagination

List endpoints support pagination with these query parameters:

- `page` (number, default: 1) - Page number
- `limit` (number, default: 10, max: 100) - Items per page

**Response includes pagination metadata:**
```json
{
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "total_pages": 5
  }
}
```

---

## Sorting & Filtering

List endpoints support sorting and filtering:

**Sort:**
- `sort` - Field to sort by
- `order` - Sort direction (asc, desc)

Example: `GET /properties?sort=created_at&order=desc`

**Filter:**
- Field-specific query parameters
- Multiple filters can be combined

Example: `GET /properties?property_type=apartment&is_rented=true`

---

## Changelog

### v1.0.0 (2024-01-15)
- Initial API release
- Authentication endpoints
- Property CRUD operations
- Valuation metrics
- Rental metrics
- Market insights
- Financial calculations
- Portfolio analytics
- Recommendations engine

---

## Support

**Documentation:** https://docs.2easy.com
**API Status:** https://status.2easy.com
**Support Email:** api@2easy.com
**GitHub Issues:** https://github.com/yourusername/2easy/issues

---

## SDKs & Libraries

### JavaScript/TypeScript
```bash
npm install @2easy/sdk
```

```typescript
import { TwoEasyClient } from '@2easy/sdk';

const client = new TwoEasyClient({
  apiKey: 'your-api-key',
  baseUrl: 'https://api.2easy.com/api/v1'
});

const properties = await client.properties.list();
```

### Python
```bash
pip install twoeasy-python
```

```python
from twoeasy import Client

client = Client(api_key='your-api-key')
properties = client.properties.list()
```

---

**Version:** 1.0.0
**Last Updated:** January 15, 2024
**Base URL:** https://api.2easy.com/api/v1
