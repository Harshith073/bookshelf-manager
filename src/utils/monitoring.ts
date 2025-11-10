/**
 * Monitoring and error tracking utilities
 * Prepared for integration with services like Sentry
 */

import type { ErrorContext, PerformanceMetric } from '@/types';

/**
 * Error tracking service
 */
class ErrorTracker {
  private enabled = false;
  private sentryDSN: string | undefined;

  /**
   * Initialize error tracking
   */
  init(dsn?: string): void {
    this.sentryDSN = dsn || import.meta.env.VITE_SENTRY_DSN;
    this.enabled = !!this.sentryDSN;

    if (this.enabled) {
      console.warn('Error tracking initialized (Sentry DSN configured)');
      // In production, initialize Sentry here:
      // Sentry.init({ dsn: this.sentryDSN });
    }
  }

  /**
   * Log an error
   */
  captureError(error: Error, context?: ErrorContext): void {
    console.error('Error captured:', error, context);

    if (this.enabled) {
      // In production, send to Sentry:
      // Sentry.captureException(error, { extra: context });
    }
  }

  /**
   * Log a message
   */
  captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info'): void {
    console[level === 'error' ? 'error' : level === 'warning' ? 'warn' : 'log'](message);

    if (this.enabled) {
      // In production, send to Sentry:
      // Sentry.captureMessage(message, level);
    }
  }

  /**
   * Set user context
   */
  setUser(id: string, data?: Record<string, unknown>): void {
    if (this.enabled) {
      // In production, set Sentry user:
      // Sentry.setUser({ id, ...data });
    }
  }

  /**
   * Add breadcrumb
   */
  addBreadcrumb(message: string, category: string, data?: Record<string, unknown>): void {
    if (this.enabled) {
      // In production, add to Sentry:
      // Sentry.addBreadcrumb({ message, category, data });
    }
  }
}

/**
 * Performance monitoring service
 */
class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];

  /**
   * Mark the start of a performance measurement
   */
  mark(name: string): void {
    if (performance && performance.mark) {
      performance.mark(name);
    }
  }

  /**
   * Measure performance between two marks
   */
  measure(name: string, startMark: string, endMark?: string): number {
    if (performance && performance.measure) {
      try {
        if (endMark) {
          performance.measure(name, startMark, endMark);
        } else {
          performance.measure(name, startMark);
        }

        const measure = performance.getEntriesByName(name)[0];
        if (measure) {
          const metric: PerformanceMetric = {
            name,
            value: measure.duration,
            timestamp: Date.now(),
          };
          this.metrics.push(metric);
          return measure.duration;
        }
      } catch (error) {
        console.warn('Performance measurement failed:', error);
      }
    }
    return 0;
  }

  /**
   * Get all metrics
   */
  getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  /**
   * Clear all metrics
   */
  clearMetrics(): void {
    this.metrics = [];
    if (performance && performance.clearMarks) {
      performance.clearMarks();
      performance.clearMeasures();
    }
  }

  /**
   * Log Core Web Vitals
   */
  logWebVitals(): void {
    if ('PerformanceObserver' in window) {
      try {
        // Largest Contentful Paint
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          console.warn('LCP:', lastEntry?.startTime);
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

        // First Input Delay
        const fidObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry) => {
            console.warn('FID:', entry.processingStart - entry.startTime);
          });
        });
        fidObserver.observe({ entryTypes: ['first-input'] });

        // Cumulative Layout Shift
        const clsObserver = new PerformanceObserver((list) => {
          let cls = 0;
          list.getEntries().forEach((entry) => {
            if (!(entry as { hadRecentInput?: boolean }).hadRecentInput) {
              cls += (entry as { value: number }).value;
            }
          });
          console.warn('CLS:', cls);
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });
      } catch (error) {
        console.warn('Web Vitals monitoring failed:', error);
      }
    }
  }
}

// Singleton instances
export const errorTracker = new ErrorTracker();
export const performanceMonitor = new PerformanceMonitor();
