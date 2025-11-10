/**
 * Core type definitions for the Personal Library Manager
 */

export type ReadingStatus = 'not-started' | 'reading' | 'completed';

export interface BookData {
  id: string;
  title: string;
  author: string;
  pages: number | null;
  currentPage: number;
  status: ReadingStatus;
  genre: string;
  notes: string;
  dateAdded: string;
}

export interface BookFormData {
  title: string;
  author: string;
  pages: number | null;
  currentPage: number;
  status: ReadingStatus;
  genre: string;
  notes: string;
}

export interface LibraryStatistics {
  total: number;
  reading: number;
  completed: number;
  notStarted: number;
}

export interface FilterOptions {
  search: string;
  status: ReadingStatus | 'all';
  author: string | 'all';
}

export interface Theme {
  mode: 'light' | 'dark';
}

export interface ExportData {
  version: string;
  exportDate: string;
  books: BookData[];
}

export interface ImportResult {
  success: boolean;
  imported: number;
  failed: number;
  errors: string[];
}

// Localization
export type Locale = 'en' | 'es' | 'fr' | 'de' | 'ja' | 'zh';

export interface I18nMessages {
  [key: string]: string | I18nMessages;
}

// Monitoring
export interface ErrorContext {
  component?: string;
  action?: string;
  metadata?: Record<string, unknown>;
}

export interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
}
