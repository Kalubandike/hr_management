import { JourFerie } from '@/types/conge_app';

/**
 * Utility functions for working with jours fériés (holidays)
 * Exigence 5.3: Integration of holidays in working days calculations
 */

/**
 * Convert jours fériés to Date objects for Calendar component
 * @param joursFeries - Array of JourFerie objects
 * @returns Array of Date objects
 */
export const getDisabledDatesFromJoursFeries = (joursFeries: JourFerie[]): Date[] => {
  return joursFeries.map(jf => new Date(jf.date));
};

/**
 * Check if a date is a holiday
 * @param date - Date to check
 * @param joursFeries - Array of JourFerie objects
 * @returns true if the date is a holiday
 */
export const isHoliday = (date: Date, joursFeries: JourFerie[]): boolean => {
  const dateStr = formatDateToISO(date);
  return joursFeries.some(jf => jf.date === dateStr);
};

/**
 * Get holiday info for a specific date
 * @param date - Date to check
 * @param joursFeries - Array of JourFerie objects
 * @returns JourFerie object if found, null otherwise
 */
export const getHolidayForDate = (date: Date, joursFeries: JourFerie[]): JourFerie | null => {
  const dateStr = formatDateToISO(date);
  return joursFeries.find(jf => jf.date === dateStr) || null;
};

/**
 * Format date to ISO string (YYYY-MM-DD)
 * @param date - Date to format
 * @returns ISO date string
 */
export const formatDateToISO = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Check if a date is a weekend (Saturday or Sunday)
 * @param date - Date to check
 * @returns true if the date is a weekend
 */
export const isWeekend = (date: Date): boolean => {
  const day = date.getDay();
  return day === 0 || day === 6; // 0 = Sunday, 6 = Saturday
};

/**
 * Calculate working days between two dates (excluding weekends and holidays)
 * Note: This is a client-side calculation for preview purposes.
 * The authoritative calculation should always come from the backend API.
 * 
 * @param startDate - Start date
 * @param endDate - End date
 * @param joursFeries - Array of JourFerie objects
 * @param includeStartHalfDay - If true, start date counts as 0.5 day
 * @param includeEndHalfDay - If true, end date counts as 0.5 day
 * @returns Number of working days
 */
export const calculateWorkingDaysClient = (
  startDate: Date,
  endDate: Date,
  joursFeries: JourFerie[],
  includeStartHalfDay: boolean = false,
  includeEndHalfDay: boolean = false
): number => {
  let workingDays = 0;
  const currentDate = new Date(startDate);
  
  while (currentDate <= endDate) {
    if (!isWeekend(currentDate) && !isHoliday(currentDate, joursFeries)) {
      workingDays += 1;
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  // Adjust for half days
  if (includeStartHalfDay) {
    workingDays -= 0.5;
  }
  if (includeEndHalfDay) {
    workingDays -= 0.5;
  }
  
  return Math.max(0, workingDays);
};

/**
 * Get all holidays for a specific year
 * @param year - Year to filter
 * @param joursFeries - Array of JourFerie objects
 * @returns Array of JourFerie objects for the specified year
 */
export const getHolidaysForYear = (year: number, joursFeries: JourFerie[]): JourFerie[] => {
  return joursFeries.filter(jf => {
    const holidayYear = new Date(jf.date).getFullYear();
    return holidayYear === year;
  });
};

/**
 * Get all holidays for a specific country
 * @param country - Country code or name
 * @param joursFeries - Array of JourFerie objects
 * @returns Array of JourFerie objects for the specified country
 */
export const getHolidaysForCountry = (country: string, joursFeries: JourFerie[]): JourFerie[] => {
  return joursFeries.filter(jf => jf.pays === country);
};

/**
 * Get upcoming holidays from today
 * @param joursFeries - Array of JourFerie objects
 * @param limit - Maximum number of holidays to return
 * @returns Array of upcoming JourFerie objects
 */
export const getUpcomingHolidays = (joursFeries: JourFerie[], limit: number = 5): JourFerie[] => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  return joursFeries
    .filter(jf => new Date(jf.date) >= today)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, limit);
};

/**
 * Group holidays by month
 * @param joursFeries - Array of JourFerie objects
 * @returns Object with month as key and array of holidays as value
 */
export const groupHolidaysByMonth = (joursFeries: JourFerie[]): Record<string, JourFerie[]> => {
  return joursFeries.reduce((acc, jf) => {
    const date = new Date(jf.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    if (!acc[monthKey]) {
      acc[monthKey] = [];
    }
    acc[monthKey].push(jf);
    
    return acc;
  }, {} as Record<string, JourFerie[]>);
};

/**
 * Create a date template function for PrimeReact Calendar
 * This function highlights holidays in the calendar
 * 
 * @param joursFeries - Array of JourFerie objects
 * @returns Date template function for Calendar component
 */
export const createHolidayDateTemplate = (joursFeries: JourFerie[]) => {
  return (date: any) => {
    const dateStr = `${date.year}-${String(date.month + 1).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`;
    const holiday = joursFeries.find(jf => jf.date === dateStr);
    
    if (holiday) {
      return (
        <div className="relative" title={holiday.nom}>
          <span className="font-bold text-red-600">{date.day}</span>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-red-500 rounded"></div>
        </div>
      );
    }
    return <span>{date.day}</span>;
  };
};

/**
 * Cache for jours fériés to avoid repeated API calls
 */
class JoursFeriesCache {
  private cache: Map<string, JourFerie[]> = new Map();
  private cacheExpiry: Map<string, number> = new Map();
  private readonly CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

  /**
   * Get cached jours fériés or null if not cached or expired
   */
  get(key: string): JourFerie[] | null {
    const expiry = this.cacheExpiry.get(key);
    if (!expiry || Date.now() > expiry) {
      this.cache.delete(key);
      this.cacheExpiry.delete(key);
      return null;
    }
    return this.cache.get(key) || null;
  }

  /**
   * Set jours fériés in cache
   */
  set(key: string, value: JourFerie[]): void {
    this.cache.set(key, value);
    this.cacheExpiry.set(key, Date.now() + this.CACHE_DURATION);
  }

  /**
   * Clear all cache
   */
  clear(): void {
    this.cache.clear();
    this.cacheExpiry.clear();
  }

  /**
   * Generate cache key from filters
   */
  static generateKey(filters: { pays?: string; annee?: number; recurrent?: boolean }): string {
    return JSON.stringify(filters);
  }
}

export const joursFeriesCache = new JoursFeriesCache();
