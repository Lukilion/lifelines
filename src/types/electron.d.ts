export {};

declare global {
  const __APP_VERSION__: string;

  interface Window {
    lifeLinesDesktop?: {
      checkForUpdates: () => Promise<{ status: 'checking' | 'unavailable' }>;
      onUpdateStatus: (
        listener: (event: {
          status:
            | 'checking'
            | 'available'
            | 'downloading'
            | 'up-to-date'
            | 'ready'
            | 'error'
            | 'no-release';
          version?: string;
          percent?: number;
        }) => void
      ) => () => void;
    };
  }
}
