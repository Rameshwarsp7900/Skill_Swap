// Performance monitoring utilities

export const measurePerformance = (name: string, fn: () => void | Promise<void>) => {
  const start = performance.now();
  
  const finish = () => {
    const end = performance.now();
    const duration = end - start;
    
    if (duration > 100) { // Log slow operations
      console.warn(`Slow operation: ${name} took ${duration.toFixed(2)}ms`);
    }
    
    // In production, you might want to send this to an analytics service
    if (process.env.NODE_ENV === 'production') {
      // Example: analytics.track('performance', { name, duration });
    }
  };
  
  try {
    const result = fn();
    
    if (result instanceof Promise) {
      return result.finally(finish);
    } else {
      finish();
      return result;
    }
  } catch (error) {
    finish();
    throw error;
  }
};

export const reportWebVitals = (metric: any) => {
  // Log Core Web Vitals
  console.log('Web Vital:', metric);
  
  // In production, send to analytics
  if (process.env.NODE_ENV === 'production') {
    // Example: analytics.track('web-vital', metric);
  }
};
