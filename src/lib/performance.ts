// Performance monitoring utility for high traffic scenarios
type PerformanceMetric = {
  name: string;
  duration: number;
  timestamp: number;
};

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private maxMetrics = 100; // Keep only last 100 metrics to prevent memory issues

  // Start timing an operation
  startTiming(name: string): () => void {
    const start = performance.now();
    
    return () => {
      const duration = performance.now() - start;
      this.recordMetric(name, duration);
    };
  }

  // Record a performance metric
  private recordMetric(name: string, duration: number): void {
    this.metrics.push({
      name,
      duration,
      timestamp: Date.now()
    });

    // Keep only the latest metrics to prevent memory bloat
    if (this.metrics.length > this.maxMetrics) {
      this.metrics = this.metrics.slice(-this.maxMetrics);
    }

    // Log slow operations in development
    if (import.meta.env.DEV && duration > 1000) {
      console.warn(`Slow operation detected: ${name} took ${duration.toFixed(2)}ms`);
    }
  }

  // Get average duration for an operation
  getAverageDuration(name: string): number {
    const relevant = this.metrics.filter(m => m.name === name);
    if (relevant.length === 0) return 0;
    
    const total = relevant.reduce((sum, m) => sum + m.duration, 0);
    return total / relevant.length;
  }

  // Get performance summary
  getSummary(): Record<string, { count: number; average: number; max: number }> {
    const summary: Record<string, { count: number; average: number; max: number }> = {};
    
    this.metrics.forEach(metric => {
      if (!summary[metric.name]) {
        summary[metric.name] = { count: 0, average: 0, max: 0 };
      }
      
      summary[metric.name].count++;
      summary[metric.name].max = Math.max(summary[metric.name].max, metric.duration);
    });

    // Calculate averages
    Object.keys(summary).forEach(name => {
      const relevant = this.metrics.filter(m => m.name === name);
      const total = relevant.reduce((sum, m) => sum + m.duration, 0);
      summary[name].average = total / relevant.length;
    });

    return summary;
  }

  // Clear all metrics (useful for memory management)
  clear(): void {
    this.metrics = [];
  }
}

// Global performance monitor instance
export const performanceMonitor = new PerformanceMonitor();

// Helper functions for common operations
export const timeApiCall = (name: string) => performanceMonitor.startTiming(`api_${name}`);
export const timeComponentRender = (componentName: string) => performanceMonitor.startTiming(`render_${componentName}`);
export const timeImageUpload = () => performanceMonitor.startTiming('image_upload');

// Network performance tracking
export function trackNetworkPerformance() {
  // Monitor fetch requests
  const originalFetch = window.fetch;
  window.fetch = async function(...args) {
    const stopTiming = timeApiCall('fetch_request');
    try {
      const response = await originalFetch.apply(this, args);
      stopTiming();
      return response;
    } catch (error) {
      stopTiming();
      throw error;
    }
  };
}

// Initialize performance tracking
export function initPerformanceTracking() {
  if (typeof window !== 'undefined') {
    trackNetworkPerformance();
    
    // Track page load performance
    window.addEventListener('load', () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      if (navigation) {
        performanceMonitor.startTiming('page_load')();
        console.log('Page load performance:', {
          loadTime: navigation.loadEventEnd - navigation.loadEventStart,
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
          totalTime: navigation.loadEventEnd - navigation.fetchStart
        });
      }
    });

    // Monitor memory usage in development
    if (import.meta.env.DEV) {
      setInterval(() => {
        if ('memory' in performance) {
          const memory = (performance as any).memory;
          if (memory.usedJSHeapSize > 50 * 1024 * 1024) { // 50MB
            console.warn('High memory usage detected:', {
              used: `${(memory.usedJSHeapSize / 1024 / 1024).toFixed(2)}MB`,
              total: `${(memory.totalJSHeapSize / 1024 / 1024).toFixed(2)}MB`,
              limit: `${(memory.jsHeapSizeLimit / 1024 / 1024).toFixed(2)}MB`
            });
          }
        }
      }, 30000); // Check every 30 seconds
    }
  }
}