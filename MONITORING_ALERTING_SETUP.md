# Monitoring & Alerting Setup Guide

**Application**: 2easy Real Estate Dashboard  
**Purpose**: Production monitoring and proactive alerting  
**Owner**: DevOps Team

---

## 🎯 Monitoring Strategy

### What to Monitor
1. **Availability**: Is the service up?
2. **Performance**: Is it fast enough?
3. **Errors**: Are users experiencing errors?
4. **Traffic**: How many users are active?
5. **Saturation**: Are we running out of resources?

### Monitoring Layers
```
┌─────────────────────────────────────┐
│  User Experience (Real User)        │  ← Most Important
├─────────────────────────────────────┤
│  Application (Errors, Performance)  │
├─────────────────────────────────────┤
│  Infrastructure (CPU, Memory)       │
├─────────────────────────────────────┤
│  Network (Latency, Bandwidth)       │
└─────────────────────────────────────┘
```

---

## 🛠️ Monitoring Tools Setup

### 1. Sentry (Error Tracking)

**Purpose**: Track application errors and exceptions

**Setup**:
```bash
# Install Sentry SDK
npm install --save @sentry/react @sentry/node
```

**Frontend Configuration** (`frontend/src/main.tsx`):
```typescript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "https://your-dsn@sentry.io/your-project",
  environment: import.meta.env.MODE,
  integrations: [
    new Sentry.BrowserTracing({
      tracePropagationTargets: ["localhost", /^https:\/\/api\.2easy\.com/],
    }),
    new Sentry.Replay({
      maskAllText: true,
      blockAllMedia: true,
    }),
  ],
  tracesSampleRate: 1.0, // Adjust in production (0.1 = 10%)
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
  
  beforeSend(event, hint) {
    // Filter out non-critical errors
    if (event.exception) {
      const error = hint.originalException;
      // Don't send network errors from browser extensions
      if (error && error.message && error.message.includes('Extension')) {
        return null;
      }
    }
    return event;
  },
});
```

**Backend Configuration** (`backend/src/index.ts`):
```typescript
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  integrations: [
    new Sentry.Integrations.Http({ tracing: true }),
    new Sentry.Integrations.Express({ app }),
  ],
});

// Request handler must be the first middleware
app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.tracingHandler());

// Error handler must be last
app.use(Sentry.Handlers.errorHandler());
```

**Alerts**:
- New error type detected
- Error rate > 5%
- Specific critical errors (auth, payment, data loss)

### 2. Vercel Analytics (Performance)

**Purpose**: Monitor frontend performance and Core Web Vitals

**Setup**:
```bash
npm install @vercel/analytics
```

**Configuration** (`frontend/src/main.tsx`):
```typescript
import { Analytics } from '@vercel/analytics/react';

function App() {
  return (
    <>
      <YourApp />
      <Analytics />
    </>
  );
}
```

**Metrics Tracked**:
- First Contentful Paint (FCP)
- Largest Contentful Paint (LCP)
- First Input Delay (FID)
- Cumulative Layout Shift (CLS)
- Time to First Byte (TTFB)

**Alerts**:
- LCP > 2.5s
- FID > 100ms
- CLS > 0.1

### 3. UptimeRobot (Availability)

**Purpose**: Monitor service uptime and alert on downtime

**Setup**:
1. Sign up at https://uptimerobot.com
2. Create HTTP(s) monitors
3. Configure alert contacts

**Monitors to Create**:
```
1. Frontend
   - URL: https://2easy.com
   - Type: HTTP(S)
   - Interval: 5 minutes
   - Alert: If down for 2+ checks

2. API Health Check
   - URL: https://api.2easy.com/health
   - Type: HTTP(S)
   - Interval: 5 minutes
   - Expected: 200 status + "ok" response

3. Database Connection
   - URL: https://api.2easy.com/health/db
   - Type: HTTP(S)
   - Interval: 10 minutes
   - Expected: 200 status
```

**Alert Channels**:
- Email: alerts@2easy.com
- SMS: +1-XXX-XXX-XXXX (on-call)
- Slack: #alerts channel
- PagerDuty: (if configured)

### 4. Supabase Monitoring

**Purpose**: Monitor database performance and health

**Dashboard Metrics**:
- Database CPU usage
- Database memory usage
- Active connections
- Query performance
- Storage usage
- API requests

**Built-in Alerts** (Supabase Dashboard → Settings → Monitoring):
- CPU usage > 80%
- Memory usage > 90%
- Connection pool > 80%
- Disk space > 80%

### 5. Railway Monitoring

**Purpose**: Monitor backend service health

**Metrics**:
- CPU usage
- Memory usage
- Network traffic
- Deployment status
- Logs

**Custom Health Check Endpoint** (`backend/src/routes/health.ts`):
```typescript
import express from 'express';
import { supabase } from '../config/database';

const router = express.Router();

// Basic health check
router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Database health check
router.get('/db', async (req, res) => {
  try {
    // Test database connection
    const { error } = await supabase
      .from('properties')
      .select('id')
      .limit(1);

    if (error) throw error;

    res.json({
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
});

// Detailed health check (for internal monitoring)
router.get('/detailed', async (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: {
      used: process.memoryUsage().heapUsed,
      total: process.memoryUsage().heapTotal,
      percentage: (process.memoryUsage().heapUsed / process.memoryUsage().heapTotal) * 100,
    },
    cpu: process.cpuUsage(),
    environment: process.env.NODE_ENV,
  };

  res.json(health);
});

export default router;
```

---

## 📊 Monitoring Dashboard Setup

### Grafana Dashboard (Optional)
For advanced visualization and monitoring.

**Metrics to Track**:
```
1. Application Metrics
   - Request rate (requests/second)
   - Error rate (errors/second)
   - Response time (p50, p95, p99)
   - Active users

2. System Metrics
   - CPU usage (%)
   - Memory usage (%)
   - Disk I/O
   - Network traffic

3. Database Metrics
   - Query time (avg, p95, p99)
   - Connection count
   - Query rate
   - Cache hit rate

4. Business Metrics
   - Signups (per hour/day)
   - Active users (DAU/MAU)
   - Properties created (per hour/day)
   - Error rates by feature
```

### Simple Monitoring Dashboard
For teams without Grafana, create a simple monitoring page:

**Route** (`frontend/src/pages/admin/MonitoringDashboard.tsx`):
```typescript
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';

export function MonitoringDashboard() {
  const { data: health } = useQuery({
    queryKey: ['health'],
    queryFn: () => api.get('/health/detailed'),
    refetchInterval: 30000, // Refresh every 30s
  });

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">System Health</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          title="Status"
          value={health?.status}
          color={health?.status === 'ok' ? 'green' : 'red'}
        />
        <MetricCard
          title="Uptime"
          value={`${Math.floor(health?.uptime / 3600)}h`}
        />
        <MetricCard
          title="Memory Usage"
          value={`${health?.memory?.percentage.toFixed(1)}%`}
          color={health?.memory?.percentage > 80 ? 'red' : 'green'}
        />
      </div>
    </div>
  );
}
```

---

## 🚨 Alert Configuration

### Alert Levels

#### Level 1: Information
- New feature usage
- Daily/weekly reports
- Deployment notifications

**Action**: No immediate action required

#### Level 2: Warning
- Performance degradation
- High resource usage (> 70%)
- Elevated error rate (1-5%)

**Action**: Investigate during business hours

#### Level 3: Error
- Service degradation
- High error rate (> 5%)
- Resource exhaustion imminent

**Action**: Immediate investigation required

#### Level 4: Critical
- Service down
- Data loss risk
- Security breach

**Action**: Page on-call immediately

### Alert Routing

```
Critical (SEV-1)
  ├─> PagerDuty (Page on-call)
  ├─> Slack #incidents
  ├─> SMS to on-call
  └─> Email to team

Error (SEV-2)
  ├─> Slack #alerts
  ├─> Email to on-call
  └─> PagerDuty (Low priority)

Warning (SEV-3)
  ├─> Slack #alerts
  └─> Email to team

Information
  └─> Slack #monitoring
```

### Alert Rules

**Critical Alerts**:
```yaml
# Service completely down
- name: Service Down
  condition: uptime_check fails for 2+ consecutive checks
  severity: critical
  channels: [pagerduty, slack, sms, email]

# Database unavailable
- name: Database Down
  condition: health/db returns 503 for 2+ consecutive checks
  severity: critical
  channels: [pagerduty, slack, sms, email]

# High error rate
- name: Critical Error Rate
  condition: error_rate > 10% for 5 minutes
  severity: critical
  channels: [pagerduty, slack, email]
```

**Error Alerts**:
```yaml
# Elevated error rate
- name: High Error Rate
  condition: error_rate > 5% for 10 minutes
  severity: error
  channels: [slack, email]

# Performance degradation
- name: Slow Response Time
  condition: p95_response_time > 1000ms for 15 minutes
  severity: error
  channels: [slack, email]

# High resource usage
- name: High Memory Usage
  condition: memory_usage > 85% for 10 minutes
  severity: error
  channels: [slack, email]
```

**Warning Alerts**:
```yaml
# Performance warning
- name: Degraded Performance
  condition: p95_response_time > 500ms for 15 minutes
  severity: warning
  channels: [slack]

# Resource warning
- name: High CPU Usage
  condition: cpu_usage > 70% for 15 minutes
  severity: warning
  channels: [slack]

# Disk space warning
- name: Low Disk Space
  condition: disk_usage > 75%
  severity: warning
  channels: [slack]
```

---

## 📈 Key Metrics & SLIs

### Service Level Indicators (SLIs)

#### Availability
**Definition**: Percentage of successful requests
**Target**: 99.9% (43 minutes downtime/month)
**Measurement**:
```
availability = successful_requests / total_requests × 100
```

#### Latency
**Definition**: Request response time
**Target**: 
- p50 < 200ms
- p95 < 500ms
- p99 < 1000ms

#### Error Rate
**Definition**: Percentage of failed requests
**Target**: < 0.1%
**Measurement**:
```
error_rate = failed_requests / total_requests × 100
```

### Business Metrics

#### User Engagement
- Daily Active Users (DAU)
- Monthly Active Users (MAU)
- DAU/MAU ratio (stickiness)
- Session duration

#### Conversion Metrics
- Signup conversion rate
- Onboarding completion rate
- Properties per user
- 30-day retention

#### Feature Usage
- Dashboard views
- Property creations
- Data exports
- Report generations

---

## 🔍 Log Aggregation

### Winston Logger Configuration
Already implemented in `backend/src/utils/logger.ts`.

**Log Levels**:
- **error**: Errors that need immediate attention
- **warn**: Warning conditions
- **info**: Informational messages
- **http**: HTTP request logs
- **debug**: Debug information (dev only)

**Structured Logging**:
```typescript
logger.info('User logged in', {
  userId: user.id,
  email: user.email,
  ip: req.ip,
  userAgent: req.get('user-agent'),
});
```

### Log Retention
- **Error logs**: 90 days
- **Application logs**: 30 days
- **Audit logs**: 1 year
- **Security logs**: 1 year

---

## ✅ Monitoring Checklist

### Initial Setup
- [ ] Sentry configured (frontend + backend)
- [ ] Vercel Analytics enabled
- [ ] UptimeRobot monitors created
- [ ] Health check endpoints implemented
- [ ] Alert channels configured
- [ ] On-call rotation established

### Ongoing Maintenance
- [ ] Weekly: Review alerts and adjust thresholds
- [ ] Monthly: Review monitoring coverage
- [ ] Quarterly: Update alert runbooks
- [ ] After incidents: Update monitoring based on learnings

### Dashboard Review
- [ ] Daily: Check error rates and performance
- [ ] Weekly: Review trends and anomalies
- [ ] Monthly: Capacity planning review
- [ ] Quarterly: SLI/SLO review

---

## 📞 Alert Response Procedures

### When You Receive an Alert

1. **Acknowledge**: Acknowledge the alert within 5 minutes
2. **Assess**: Determine severity and impact
3. **Investigate**: Follow runbook for that alert type
4. **Escalate**: If needed, follow escalation procedure
5. **Resolve**: Fix the issue
6. **Document**: Update incident log

### Alert Fatigue Prevention
- Set appropriate thresholds (avoid false positives)
- Group related alerts
- Use alert suppression during deployments
- Regular alert tuning based on feedback

---

**Next Steps**: Set up all monitoring tools and test alerts before launch.
