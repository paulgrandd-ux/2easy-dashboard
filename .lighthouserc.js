module.exports = {
  ci: {
    collect: {
      url: [
        'https://staging.2easy.com/',
        'https://staging.2easy.com/login',
        'https://staging.2easy.com/dashboard',
        'https://staging.2easy.com/portfolio',
      ],
      numberOfRuns: 3,
      settings: {
        preset: 'desktop',
        throttling: {
          rttMs: 40,
          throughputKbps: 10 * 1024,
          cpuSlowdownMultiplier: 1,
        },
      },
    },
    assert: {
      preset: 'lighthouse:recommended',
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.9 }],
        'categories:best-practices': ['error', { minScore: 0.9 }],
        'categories:seo': ['error', { minScore: 0.9 }],
        'first-contentful-paint': ['warn', { maxNumericValue: 2000 }],
        'largest-contentful-paint': ['warn', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['warn', { maxNumericValue: 0.1 }],
        'total-blocking-time': ['warn', { maxNumericValue: 300 }],
        'speed-index': ['warn', { maxNumericValue: 3400 }],
        'uses-responsive-images': 'warn',
        'offscreen-images': 'warn',
        'unused-css-rules': 'warn',
        'unused-javascript': 'warn',
        'modern-image-formats': 'warn',
        'uses-optimized-images': 'warn',
        'uses-text-compression': 'warn',
        'uses-rel-preconnect': 'warn',
        'uses-http2': 'warn',
        'font-display': 'warn',
        'no-document-write': 'error',
        'no-vulnerable-libraries': 'error',
        'js-libraries': 'off',
        'uses-passive-event-listeners': 'warn',
      },
    },
    upload: {
      target: 'temporary-public-storage',
    },
  },
};
