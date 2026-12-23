import { GlobalContext } from '@contexts/global';
import { useContext } from 'react';

const useFormatBytes = () => {
  const { info } = useContext(GlobalContext);
  const { os } = info;
  const unitMap = {
    fr: ['octets', 'Ko', 'Mo', 'Go', 'To', 'Po', 'Eo', 'Zo', 'Yo'],
    en: ['bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'],
  };

  const formatBytes = (bytes: number, decimals: number = 2) => {
    const sizes = unitMap[os.locale as keyof typeof unitMap] ?? unitMap['en'];
    if (bytes === 0) return `0 ${sizes[0]}`;

    const k = 1024;
    const dm = decimals <= 0 ? 0 : decimals;
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  return {
    formatBytes,
  };
};

export { useFormatBytes };
