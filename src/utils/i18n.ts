/**
 * Internationalization utilities
 */

import type { I18nMessages, Locale } from '@/types';

const DEFAULT_LOCALE: Locale = 'en';
const LOCALE_STORAGE_KEY = 'library-locale';

// Message translations
const messages: Record<Locale, I18nMessages> = {
  en: {
    app: {
      title: 'Personal Library Manager',
      subtitle: 'Track your books, authors, and reading progress',
    },
    buttons: {
      addBook: 'Add New Book',
      edit: 'Edit',
      delete: 'Delete',
      save: 'Save',
      cancel: 'Cancel',
      import: 'Import',
      export: 'Export',
    },
    form: {
      title: 'Title',
      author: 'Author',
      pages: 'Total Pages',
      currentPage: 'Current Page',
      status: 'Reading Status',
      genre: 'Genre',
      notes: 'Notes',
    },
    status: {
      notStarted: 'Not Started',
      reading: 'Reading',
      completed: 'Completed',
      all: 'All Status',
    },
    stats: {
      totalBooks: 'Total Books',
      reading: 'Currently Reading',
      completed: 'Completed',
    },
    messages: {
      deleteConfirm: 'Are you sure you want to delete this book?',
      importSuccess: 'Successfully imported {count} books',
      importError: 'Failed to import books',
      exportSuccess: 'Books exported successfully',
    },
  },
  es: {
    app: {
      title: 'Gestor de Biblioteca Personal',
      subtitle: 'Rastrea tus libros, autores y progreso de lectura',
    },
    buttons: {
      addBook: 'Agregar Nuevo Libro',
      edit: 'Editar',
      delete: 'Eliminar',
      save: 'Guardar',
      cancel: 'Cancelar',
      import: 'Importar',
      export: 'Exportar',
    },
    // ... more translations
  },
  fr: {
    app: {
      title: 'Gestionnaire de Bibliothèque Personnelle',
      subtitle: 'Suivez vos livres, auteurs et progrès de lecture',
    },
    // ... more translations
  },
  de: {
    app: {
      title: 'Persönlicher Bibliotheksmanager',
      subtitle: 'Verfolgen Sie Ihre Bücher, Autoren und Lesefortschritt',
    },
    // ... more translations
  },
  ja: {
    app: {
      title: '個人図書館マネージャー',
      subtitle: '本、著者、読書の進捗を追跡',
    },
    // ... more translations
  },
  zh: {
    app: {
      title: '个人图书馆管理器',
      subtitle: '跟踪您的书籍、作者和阅读进度',
    },
    // ... more translations
  },
};

/**
 * Get the current locale
 */
export function getCurrentLocale(): Locale {
  const stored = localStorage.getItem(LOCALE_STORAGE_KEY) as Locale | null;
  if (stored && messages[stored]) {
    return stored;
  }

  // Try to detect from browser
  const browserLang = navigator.language.split('-')[0] as Locale;
  if (messages[browserLang]) {
    return browserLang;
  }

  return DEFAULT_LOCALE;
}

/**
 * Set the current locale
 */
export function setLocale(locale: Locale): void {
  if (!messages[locale]) {
    console.warn(`Locale ${locale} not supported, falling back to ${DEFAULT_LOCALE}`);
    locale = DEFAULT_LOCALE;
  }
  localStorage.setItem(LOCALE_STORAGE_KEY, locale);
}

/**
 * Get a translated message
 */
export function t(key: string, replacements?: Record<string, string | number>): string {
  const locale = getCurrentLocale();
  const keys = key.split('.');
  let value: I18nMessages | string = messages[locale] || messages[DEFAULT_LOCALE];

  for (const k of keys) {
    if (typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      return key; // Return key if translation not found
    }
  }

  let result = typeof value === 'string' ? value : key;

  // Replace placeholders
  if (replacements) {
    Object.entries(replacements).forEach(([placeholder, replaceValue]) => {
      result = result.replace(`{${placeholder}}`, String(replaceValue));
    });
  }

  return result;
}

/**
 * Get all available locales
 */
export function getAvailableLocales(): Locale[] {
  return Object.keys(messages) as Locale[];
}
