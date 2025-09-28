import { useEffect, useRef, useState, useCallback } from 'react';

// Performance monitoring utility
class PerformanceMonitor {
  private measurements: Map<string, number> = new Map();

  startMeasurement(name: string) {
    this.measurements.set(name, performance.now());
  }

  endMeasurement(name: string): number {
    const startTime = this.measurements.get(name);
    if (!startTime) {
      console.warn(`No start measurement found for: ${name}`);
      return 0;
    }

    const duration = performance.now() - startTime;
    this.measurements.delete(name);

    if (__DEV__) {
      console.log(`Performance: ${name} took ${duration.toFixed(2)}ms`);
    }

    return duration;
  }

  // Measure React component render time
  measureRender(componentName: string, renderFn: () => any) {
    this.startMeasurement(`render-${componentName}`);
    const result = renderFn();
    this.endMeasurement(`render-${componentName}`);
    return result;
  }

  // Measure async operations
  async measureAsync<T>(name: string, asyncFn: () => Promise<T>): Promise<T> {
    this.startMeasurement(name);
    try {
      const result = await asyncFn();
      return result;
    } finally {
      this.endMeasurement(name);
    }
  }
}

export const performanceMonitor = new PerformanceMonitor();

// React hook for measuring component render performance
export const useRenderTime = (componentName: string) => {
  const renderCount = useRef(0);
  const lastRenderTime = useRef(0);

  useEffect(() => {
    renderCount.current += 1;
    const renderTime = performance.now();

    if (lastRenderTime.current > 0) {
      const timeSinceLastRender = renderTime - lastRenderTime.current;
      if (__DEV__ && timeSinceLastRender > 16) {
        // More than one frame
        console.warn(
          `${componentName} re-rendered after ${timeSinceLastRender.toFixed(2)}ms (render #${renderCount.current})`
        );
      }
    }

    lastRenderTime.current = renderTime;
  });

  return {
    renderCount: renderCount.current,
    lastRenderTime: lastRenderTime.current,
  };
};

// Hook for debouncing expensive operations
export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Hook for throttling frequent operations
export const useThrottle = <T extends (...args: any[]) => any>(callback: T, delay: number): T => {
  const lastCall = useRef<number>(0);
  const timeoutRef = useRef<NodeJS.Timeout>();

  return useCallback(
    ((...args: Parameters<T>) => {
      const now = Date.now();

      if (now - lastCall.current >= delay) {
        lastCall.current = now;
        return callback(...args);
      } else {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(
          () => {
            lastCall.current = Date.now();
            callback(...args);
          },
          delay - (now - lastCall.current)
        );
      }
    }) as T,
    [callback, delay]
  );
};

// Memory usage monitoring (for development)
export const logMemoryUsage = (label: string) => {
  if (__DEV__ && (global as any).performance?.memory) {
    const memory = (global as any).performance.memory;
    console.log(`Memory ${label}:`, {
      used: `${(memory.usedJSHeapSize / 1024 / 1024).toFixed(2)} MB`,
      total: `${(memory.totalJSHeapSize / 1024 / 1024).toFixed(2)} MB`,
      limit: `${(memory.jsHeapSizeLimit / 1024 / 1024).toFixed(2)} MB`,
    });
  }
};

// Image caching utility
export class ImageCache {
  private static cache = new Map<string, string>();
  private static readonly MAX_CACHE_SIZE = 50;

  static async preloadImage(uri: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        this.addToCache(uri, uri);
        resolve();
      };
      image.onerror = reject;
      image.src = uri;
    });
  }

  static addToCache(key: string, uri: string) {
    if (this.cache.size >= this.MAX_CACHE_SIZE) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(key, uri);
  }

  static getFromCache(key: string): string | undefined {
    return this.cache.get(key);
  }

  static clearCache() {
    this.cache.clear();
  }
}
