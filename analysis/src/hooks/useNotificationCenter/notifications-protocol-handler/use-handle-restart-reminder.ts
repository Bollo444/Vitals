import { useNotification } from '@hooks/useNotification';
import { useLocalForage } from '@vantage/core-hooks';
import { useTranslation } from 'react-i18next';

export const useHandleRestartReminder = () => {
  const notification = useNotification();
  const { setItem } = useLocalForage();
  const { t } = useTranslation();

  const handleRestartReminder = () => {
    setItem('[LocalStorageKey] DelayRestartReminderTime', new Date().getTime());

    notification.notify({
      color: 'success',
      title: t('notificationCenter.RestartReminder.setup'),
      type: 'restart-reminder',
    });
  };
  return { handleRestartReminder };
};
