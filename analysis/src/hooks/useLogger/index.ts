import { createLogger } from '@vantage/core-hooks';

export const useLogger = () => {
  const log = createLogger(
    `Consumer App v${import.meta.env.PUBLIC_APP_VERSION}: {0}`
  );

  return {
    debug: log('debug'),
    error: log('error'),
    info: log('info'),
    trace: log('trace'),
    warn: log('warn'),
  };
};
