# Load Testing Guide - 2easy Real Estate Dashboard

## Overview
This guide provides instructions for load testing the application to ensure it can handle expected traffic and identify performance bottlenecks before launch.

---

## 🎯 Testing Objectives

1. **Capacity Planning**: Determine maximum concurrent users
2. **Performance Baseline**: Establish normal response times
3. **Breaking Point**: Find system limits
4. **Bottleneck Identification**: Identify weak points
5. **Scalability Assessment**: Test horizontal/vertical scaling

---

## 📊 Load Testing Scenarios

### Scenario 1: Normal Load
**Target**: Simulate typical daily usage

- **Concurrent Users**: 100
- **Duration**: 30 minutes
- **Ramp-up**: 5 minutes
- **Expected Metrics**:
  - Response time (p95): < 500ms
  - Error rate: < 0.1%
  - Throughput: 1000+ requests/minute

### Scenario 2: Peak Load
**Target**: Simulate peak usage (marketing campaign, launch day)

- **Concurrent Users**: 500
- **Duration**: 15 minutes
- **Ramp-up**: 2 minutes
- **Expected Metrics**:
  - Response time (p95): < 1000ms
  - Error rate: < 1%
  - Throughput: 5000+ requests/minute

### Scenario 3: Stress Test
**Target**: Find breaking point

- **Concurrent Users**: Start at 100, increase by 100 every 5 min
- **Duration**: Until system fails
- **Goal**: Identify maximum capacity
- **Recovery**: Verify system recovers gracefully

### Scenario 4: Endurance Test
**Target**: Test system stability over time

- **Concurrent Users**: 200
- **Duration**: 4 hours
- **Goal**: Detect memory leaks, resource exhaustion
- **Monitor**: Memory usage, CPU, database connections

---

## 🛠️ Tools

### Option 1: k6 (Recommended)
Modern load testing tool with great JavaScript support.

**Installation**:
```bash
# macOS
brew install k6

# Linux
sudo apt-get install k6

# Windows
choco install k6
```

**Example Test Script** (`tests/load/basic-load-test.js`):
```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '5m', target: 100 },  // Ramp up to 100 users
    { duration: '30m', target: 100 }, // Stay at 100 users
    { duration: '5m', target: 0 },    // Ramp down to 0 users
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests must complete below 500ms
    errors: ['rate<0.01'],             // Error rate must be below 1%
  },
};

const BASE_URL = __ENV.API_URL || 'https://api.2easy.com';

export default function () {
  // Test authentication
  const loginRes = http.post(`${BASE_URL}/api/v1/auth/login`, {
    email: 'test@example.com',
    password: 'TestPassword123!',
  });

  const loginSuccess = check(loginRes, {
    'login status is 200': (r) => r.status === 200,
    'login has token': (r) => r.json('data.token') !== undefined,
  });
  errorRate.add(!loginSuccess);

  if (!loginSuccess) {
    return;
  }

  const token = loginRes.json('data.token');
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  sleep(1);

  // Test dashboard
  const dashboardRes = http.get(`${BASE_URL}/api/v1/dashboard/quick-stats`, {
    headers,
  });

  const dashboardSuccess = check(dashboardRes, {
    'dashboard status is 200': (r) => r.status === 200,
  });
  errorRate.add(!dashboardSuccess);

  sleep(2);

  // Test properties list
  const propertiesRes = http.get(`${BASE_URL}/api/v1/properties`, {
    headers,
  });

  const propertiesSuccess = check(propertiesRes, {
    'properties status is 200': (r) => r.status === 200,
  });
  errorRate.add(!propertiesSuccess);

  sleep(3);

  // Test property creation
  const createPropertyRes = http.post(
    `${BASE_URL}/api/v1/properties`,
    JSON.stringify({
      address: {
        street: '123 Test Street',
        city: 'Berlin',
        postal_code: '10115',
        country: 'Germany',
      },
      property_type: 'apartment',
      usable_area_sqm: 75,
      construction_year: 2015,
    }),
    { headers }
  );

  const createSuccess = check(createPropertyRes, {
    'create property status is 201': (r) => r.status === 201,
  });
  errorRate.add(!createSuccess);

  sleep(5);
}
```

**Run Test**:
```bash
# Basic load test
k6 run tests/load/basic-load-test.js

# With environment variable
API_URL=https://staging-api.2easy.com k6 run tests/load/basic-load-test.js

# Output results to file
k6 run --out json=results.json tests/load/basic-load-test.js
```

### Option 2: Apache JMeter
GUI-based load testing tool.

**Installation**:
```bash
# macOS
brew install jmeter

# Download from: https://jmeter.apache.org/download_jmeter.cgi
```

**Test Plan**:
1. Add Thread Group (100 users, 5s ramp-up)
2. Add HTTP Request Defaults (base URL)
3. Add HTTP Requests for each endpoint
4. Add Listeners (View Results Tree, Summary Report)
5. Run test and analyze results

### Option 3: Artillery
Simple, powerful load testing toolkit.

**Installation**:
```bash
npm install -g artillery
```

**Test Configuration** (`tests/load/artillery.yml`):
```yaml
config:
  target: "https://api.2easy.com"
  phases:
    - duration: 300
      arrivalRate: 20
      name: "Warm up"
    - duration: 600
      arrivalRate: 50
      name: "Sustained load"
  http:
    timeout: 10
scenarios:
  - name: "User flow"
    flow:
      - post:
          url: "/api/v1/auth/login"
          json:
            email: "test@example.com"
            password: "TestPassword123!"
          capture:
            - json: "$.data.token"
              as: "token"
      - get:
          url: "/api/v1/dashboard/quick-stats"
          headers:
            Authorization: "Bearer {{ token }}"
      - get:
          url: "/api/v1/properties"
          headers:
            Authorization: "Bearer {{ token }}"
```

**Run Test**:
```bash
artillery run tests/load/artillery.yml
```

---

## 📈 Metrics to Monitor

### Application Metrics
- **Response Time**: p50, p95, p99
- **Throughput**: Requests per second
- **Error Rate**: % of failed requests
- **Concurrent Users**: Active sessions
- **Request Queue**: Pending requests

### Server Metrics
- **CPU Usage**: Should stay < 80%
- **Memory Usage**: Watch for leaks
- **Disk I/O**: Read/write rates
- **Network**: Bandwidth usage

### Database Metrics
- **Query Time**: Average, p95, p99
- **Connection Pool**: Active connections
- **Query Queue**: Pending queries
- **Deadlocks**: Should be zero
- **Cache Hit Rate**: Should be > 90%

### Supabase Metrics
- Monitor in Supabase Dashboard:
  - Database CPU
  - Database Memory
  - Connection count
  - Query performance
  - API requests

---

## 🔍 Analyzing Results

### Good Performance Indicators
✅ Response times stable under load
✅ Error rate < 1%
✅ No memory leaks over time
✅ Database connections stable
✅ System recovers after load spike

### Warning Signs
⚠️ Response times increasing over time
⚠️ Error rate > 1%
⚠️ Memory usage climbing steadily
⚠️ Connection pool exhaustion
⚠️ High CPU usage (> 80%)

### Critical Issues
🚨 System crashes under load
🚨 Database connection failures
🚨 Cascading failures
🚨 Data corruption
🚨 Unable to recover after load

---

## 🛠️ Performance Optimization Tips

### Backend Optimizations
1. **Add database indexes** on frequently queried columns
2. **Enable connection pooling** (Supabase does this)
3. **Implement caching** for expensive queries
4. **Optimize database queries** (use EXPLAIN ANALYZE)
5. **Add rate limiting** to prevent abuse

### Frontend Optimizations
1. **Implement lazy loading** for routes and images
2. **Code split** large bundles
3. **Use CDN** for static assets
4. **Enable compression** (gzip/brotli)
5. **Optimize images** (WebP, proper sizing)

### Infrastructure Scaling
1. **Vertical Scaling**: Upgrade server resources
2. **Horizontal Scaling**: Add more servers
3. **Database Scaling**: Upgrade Supabase plan
4. **CDN**: Use Vercel Edge Network
5. **Caching Layer**: Add Redis (future)

---

## 📋 Load Testing Checklist

Before testing:
- [ ] Create test user accounts
- [ ] Prepare test data
- [ ] Set up monitoring dashboards
- [ ] Notify team of test schedule
- [ ] Test on staging environment first
- [ ] Have rollback plan ready

During testing:
- [ ] Monitor all metrics in real-time
- [ ] Take screenshots of dashboards
- [ ] Document any issues encountered
- [ ] Note when system degrades
- [ ] Record breaking point

After testing:
- [ ] Analyze results
- [ ] Create performance report
- [ ] Identify bottlenecks
- [ ] Prioritize optimizations
- [ ] Re-test after fixes
- [ ] Document findings

---

## 📊 Sample Load Test Report Template

```markdown
# Load Test Report - [Date]

## Test Configuration
- Tool: k6
- Scenario: Peak Load
- Concurrent Users: 500
- Duration: 15 minutes
- Environment: Staging

## Results Summary
- Total Requests: 45,000
- Success Rate: 99.8%
- Average Response Time: 245ms
- p95 Response Time: 487ms
- p99 Response Time: 892ms
- Throughput: 5,000 req/min

## Performance by Endpoint
| Endpoint | Avg (ms) | p95 (ms) | Success Rate |
|----------|----------|----------|--------------|
| /api/v1/auth/login | 156 | 298 | 100% |
| /api/v1/properties | 189 | 356 | 99.9% |
| /api/v1/dashboard | 267 | 512 | 99.7% |

## System Metrics
- Peak CPU: 72%
- Peak Memory: 1.2GB / 2GB
- Database Connections: 45 / 100
- No errors logged

## Issues Found
1. Property valuation endpoint slow under load (> 1s)
2. Memory usage increased 15% during test
3. One timeout on dashboard endpoint

## Recommendations
1. Add caching for property valuations
2. Optimize dashboard query (missing index)
3. Increase timeout threshold to 2s
4. Monitor memory usage in production

## Conclusion
✅ System passed peak load test
✅ Ready for production with noted optimizations
```

---

## 🚀 Production Load Testing Strategy

### Before Launch
1. Test with 2x expected peak load
2. Test with 10x expected average load
3. Run 4-hour endurance test
4. Simulate traffic spikes

### After Launch
1. Monitor real traffic patterns
2. Run monthly load tests
3. Test before major releases
4. Test before marketing campaigns

### Continuous Improvement
1. Baseline performance after each release
2. Set performance budgets
3. Alert on performance degradation
4. Regular capacity planning

---

**Next Steps**: Set up load testing environment and run baseline tests before launch.
