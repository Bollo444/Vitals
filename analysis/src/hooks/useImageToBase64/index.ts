import { useSanitizeUrl } from '@vantage/core-hooks';
import { useMemoizedFn } from 'ahooks';

export const useImageToBase64 = () => {
  const sanitizeUrl = useSanitizeUrl();

  return useMemoizedFn<(url: string) => Promise<string>>((url) =>
    fetch(sanitizeUrl(url))
      .then((response) => response.blob())
      .then(
        (blob) =>
          new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          })
      )
  );
};
