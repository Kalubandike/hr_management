import { QueryClient } from '@tanstack/react-query';

// Optimized React Query configuration
export const queryConfig = {
  defaultOptions: {
    queries: {
      // Cache data for 5 minutes by default
      staleTime: 5 * 60 * 1000,
      // Keep data in cache for 10 minutes
      gcTime: 10 * 60 * 1000,
      // Retry failed requests 2 times
      retry: 2,
      // Retry delay with exponential backoff
      retryDelay: (attemptIndex: number) => Math.min(1000 * 2 ** attemptIndex, 30000),
      // Refetch on window focus for critical data
      refetchOnWindowFocus: false,
      // Don't refetch on reconnect by default
      refetchOnReconnect: false,
      // Enable background refetch
      refetchInterval:  false as const,
    },
    mutations: {
      // Retry mutations once
      retry: 1,
      // Retry delay for mutations
      retryDelay: 1000,
    },
  },
};

// Create optimized query client
export const createOptimizedQueryClient = () => {
  return new QueryClient(queryConfig);
};

// Query keys factory for better cache management
export const queryKeys = {
  // Employee queries
  employees: {
    all: ['employees'] as const,
    lists: () => [...queryKeys.employees.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.employees.lists(), { filters }] as const,
    details: () => [...queryKeys.employees.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.employees.details(), id] as const,
  },
  
  // Contract queries
  contracts: {
    all: ['contracts'] as const,
    lists: () => [...queryKeys.contracts.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.contracts.lists(), { filters }] as const,
    details: () => [...queryKeys.contracts.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.contracts.details(), id] as const,
    byEmployee: (employeeId: number) => [...queryKeys.contracts.all, 'byEmployee', employeeId] as const,
  },
  
  // Document queries
  documents: {
    all: ['documents'] as const,
    lists: () => [...queryKeys.documents.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.documents.lists(), { filters }] as const,
    details: () => [...queryKeys.documents.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.documents.details(), id] as const,
    byEmployee: (employeeId: number) => [...queryKeys.documents.all, 'byEmployee', employeeId] as const,
    expiring: (days: number) => [...queryKeys.documents.all, 'expiring', days] as const,
  },
  
  // Service queries
  services: {
    all: ['services'] as const,
    lists: () => [...queryKeys.services.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.services.lists(), { filters }] as const,
    details: () => [...queryKeys.services.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.services.details(), id] as const,
  },
  
  // Position queries
  positions: {
    all: ['positions'] as const,
    lists: () => [...queryKeys.positions.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.positions.lists(), { filters }] as const,
    details: () => [...queryKeys.positions.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.positions.details(), id] as const,
    byService: (serviceId: number) => [...queryKeys.positions.all, 'byService', serviceId] as const,
  },
  
  // User queries
  users: {
    all: ['users'] as const,
    lists: () => [...queryKeys.users.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.users.lists(), { filters }] as const,
    details: () => [...queryKeys.users.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.users.details(), id] as const,
    permissions: (id: number) => [...queryKeys.users.detail(id), 'permissions'] as const,
  },
  
  // RBAC queries
  rbac: {
    groups: {
      all: ['rbac', 'groups'] as const,
      lists: () => [...queryKeys.rbac.groups.all, 'list'] as const,
      list: (filters: any) => [...queryKeys.rbac.groups.lists(), { filters }] as const,
      details: () => [...queryKeys.rbac.groups.all, 'detail'] as const,
      detail: (id: number) => [...queryKeys.rbac.groups.details(), id] as const,
    },
    permissions: {
      all: ['rbac', 'permissions'] as const,
      lists: () => [...queryKeys.rbac.permissions.all, 'list'] as const,
      list: (filters: any) => [...queryKeys.rbac.permissions.lists(), { filters }] as const,
      details: () => [...queryKeys.rbac.permissions.all, 'detail'] as const,
      detail: (id: number) => [...queryKeys.rbac.permissions.details(), id] as const,
    },
  },
  
  // Audit queries
  audit: {
    all: ['audit'] as const,
    logs: () => [...queryKeys.audit.all, 'logs'] as const,
    log: (filters: any) => [...queryKeys.audit.logs(), { filters }] as const,
  },
  
  // Dashboard queries
  dashboard: {
    all: ['dashboard'] as const,
    stats: () => [...queryKeys.dashboard.all, 'stats'] as const,
    charts: () => [...queryKeys.dashboard.all, 'charts'] as const,
  },
};

// Cache invalidation helpers
export const invalidateQueries = {
  employees: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.employees.all });
  },
  contracts: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.contracts.all });
  },
  documents: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.documents.all });
  },
  services: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.services.all });
  },
  positions: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.positions.all });
  },
  users: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
  },
  rbac: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: ['rbac'] });
  },
  audit: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.audit.all });
  },
  dashboard: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
  },
  all: (queryClient: QueryClient) => {
    queryClient.invalidateQueries();
  },
};

// Prefetch helpers for better UX
export const prefetchQueries = {
  employeeDetails: async (queryClient: QueryClient, id: number) => {
    // Prefetch employee contracts and documents when viewing employee details
    await Promise.all([
      queryClient.prefetchQuery({
        queryKey: queryKeys.contracts.byEmployee(id),
        staleTime: 2 * 60 * 1000, // 2 minutes
      }),
      queryClient.prefetchQuery({
        queryKey: queryKeys.documents.byEmployee(id),
        staleTime: 2 * 60 * 1000, // 2 minutes
      }),
    ]);
  },
};

// Performance monitoring
export const queryMetrics = {
  logSlowQueries: (threshold: number = 2000) => {
    return {
      onSuccess: (data: any, query: any) => {
        const duration = Date.now() - query.state.dataUpdatedAt;
        if (duration > threshold) {
          console.warn(`Slow query detected: ${query.queryKey.join('.')} took ${duration}ms`);
        }
      },
    };
  },
};