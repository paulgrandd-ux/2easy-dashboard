/**
 * Performance utilities for optimization
 * Includes debounce, throttle, lazy loading, and performance monitoring
 */

/**
 * Debounce function - delays execution until after wait time has passed since last call
 * Useful for search inputs, window resize handlers
 *
 * @param func - Function to debounce
 * @param wait - Wait time in milliseconds
 * @returns Debounced function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function - ensures function is called at most once per specified time period
 * Useful for scroll handlers, mouse move handlers
 *
 * @param func - Function to throttle
 * @param limit - Time limit in milliseconds
 * @returns Throttled function
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Check if user prefers reduced motion
 * Used to disable animations for accessibility
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Measure component render time
 * Useful for identifying performance bottlenecks
 *
 * @param componentName - Name of component being measured
 */
export function measureRenderTime(componentName: string) {
  if (process.env.NODE_ENV === 'production') return;

  const startMark = `${componentName}-start`;
  const endMark = `${componentName}-end`;
  const measureName = `${componentName}-render`;

  performance.mark(startMark);

  return () => {
    performance.mark(endMark);
    performance.measure(measureName, startMark, endMark);

    const measure = performance.getEntriesByName(measureName)[0];
    if (measure) {
      console.log(`${componentName} render time:`, measure.duration.toFixed(2), 'ms');
    }

    // Cleanup
    performance.clearMarks(startMark);
    performance.clearMarks(endMark);
    performance.clearMeasures(measureName);
  };
}

/**
 * Report Core Web Vitals to analytics
 * LCP (Largest Contentful Paint), FID (First Input Delay), CLS (Cumulative Layout Shift)
 */
export function reportWebVitals(onPerfEntry?: (metric: any) => void) {
  if (onPerfEntry && onPerfEntry instanceof Function) {
    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
      getCLS(onPerfEntry);
      getFID(onPerfEntry);
      getFCP(onPerfEntry);
      getLCP(onPerfEntry);
      getTTFB(onPerfEntry);
    });
  }
}

/**
 * Lazy load image with Intersection Observer
 * Improves initial page load by only loading visible images
 *
 * @param imgElement - Image element to lazy load
 */
export function lazyLoadImage(imgElement: HTMLImageElement) {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          const src = img.getAttribute('data-src');

          if (src) {
            img.src = src;
            img.removeAttribute('data-src');
          }

          obs.unobserve(img);
        }
      });
    },
    {
      rootMargin: '50px', // Start loading 50px before entering viewport
    }
  );

  observer.observe(imgElement);

  return () => observer.disconnect();
}

/**
 * Preload critical resources
 * Improves perceived performance by loading assets early
 *
 * @param href - Resource URL
 * @param as - Resource type (image, script, style, font, etc.)
 */
export function preloadResource(href: string, as: string) {
  const link = document.createElement('link');
  link.rel = 'preload';
  link.href = href;
  link.as = as;

  if (as === 'font') {
    link.setAttribute('crossorigin', 'anonymous');
  }

  document.head.appendChild(link);
}

/**
 * Preconnect to external domains
 * Reduces latency for external resources
 *
 * @param url - Domain to preconnect
 */
export function preconnect(url: string) {
  const link = document.createElement('link');
  link.rel = 'preconnect';
  link.href = url;
  document.head.appendChild(link);
}

/**
 * Dynamically import component (code splitting)
 * Reduces initial bundle size
 *
 * @param importFunc - Dynamic import function
 * @returns Lazy loaded component
 */
export function lazyLoadComponent<T extends React.ComponentType<any>>(
  importFunc: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return React.lazy(importFunc);
}

/**
 * Memoize expensive calculations
 * Caches result based on arguments
 *
 * @param fn - Function to memoize
 * @returns Memoized function
 */
export function memoize<T extends (...args: any[]) => any>(fn: T): T {
  const cache = new Map();

  return ((...args: Parameters<T>) => {
    const key = JSON.stringify(args);

    if (cache.has(key)) {
      return cache.get(key);
    }

    const result = fn(...args);
    cache.set(key, result);
    return result;
  }) as T;
}

/**
 * Check if device is mobile/tablet
 * Useful for conditional optimizations
 */
export function isMobileDevice(): boolean {
  if (typeof window === 'undefined') return false;

  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
}

/**
 * Check if device is low-end (based on hardware concurrency)
 * Used to reduce animations/features on low-end devices
 */
export function isLowEndDevice(): boolean {
  if (typeof window === 'undefined') return false;

  // Check for device memory (if available)
  const deviceMemory = (navigator as any).deviceMemory;
  if (deviceMemory && deviceMemory < 4) return true;

  // Check for hardware concurrency (CPU cores)
  const hardwareConcurrency = navigator.hardwareConcurrency;
  if (hardwareConcurrency && hardwareConcurrency < 4) return true;

  // Check for save-data preference
  const connection = (navigator as any).connection;
  if (connection && connection.saveData) return true;

  return false;
}

/**
 * Get network connection type
 * Useful for adaptive loading strategies
 */
export function getConnectionType(): string {
  if (typeof window === 'undefined') return 'unknown';

  const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;

  if (!connection) return 'unknown';

  return connection.effectiveType || 'unknown'; // '4g', '3g', '2g', 'slow-2g'
}

/**
 * Adaptive image loading based on network speed
 *
 * @param highQualityUrl - High quality image URL
 * @param lowQualityUrl - Low quality image URL
 * @returns Appropriate image URL based on connection
 */
export function getAdaptiveImageUrl(highQualityUrl: string, lowQualityUrl: string): string {
  const connectionType = getConnectionType();

  // Use low quality on slow connections
  if (connectionType === 'slow-2g' || connectionType === '2g') {
    return lowQualityUrl;
  }

  // Use high quality on fast connections
  return highQualityUrl;
}

/**
 * Request Idle Callback wrapper with fallback
 * Schedules non-critical work during browser idle time
 *
 * @param callback - Function to execute during idle time
 * @param options - Configuration options
 */
export function requestIdleCallback(
  callback: IdleRequestCallback,
  options?: IdleRequestOptions
): number {
  if ('requestIdleCallback' in window) {
    return window.requestIdleCallback(callback, options);
  }

  // Fallback for browsers without requestIdleCallback
  return setTimeout(() => {
    const start = Date.now();
    callback({
      didTimeout: false,
      timeRemaining: () => Math.max(0, 50 - (Date.now() - start)),
    } as IdleDeadline);
  }, 1) as any;
}

/**
 * Cancel Idle Callback wrapper
 *
 * @param handle - Handle returned from requestIdleCallback
 */
export function cancelIdleCallback(handle: number): void {
  if ('cancelIdleCallback' in window) {
    window.cancelIdleCallback(handle);
  } else {
    clearTimeout(handle);
  }
}

// Export React import for lazyLoadComponent
import React from 'react';
