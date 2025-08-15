export type ToastVariant = 'default' | 'destructive' | 'success' | 'warning';

export interface ToastOptions {
  title?: string;
  description?: string;
  variant?: ToastVariant;
}

export function useToast() {
  const toast = ({ title, description, variant }: ToastOptions) => {
    const prefix = variant ? `[${variant.toUpperCase()}] ` : '';
    const message = `${prefix}${title ?? ''}${title && description ? ' - ' : ''}${description ?? ''}`.trim();

    if (typeof window !== 'undefined') {
      try {
        // Basic, non-blocking feedback in dev; can be replaced with a proper toast provider later
        // eslint-disable-next-line no-console
        console.info(message || '[toast]');
      } catch {
        // noop
      }
    }
  };

  return { toast };
}




