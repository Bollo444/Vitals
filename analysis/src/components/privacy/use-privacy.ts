import { useItemLoadStatus } from '@components/app-event/use-send-app-event';
import { showWelcomeSession } from '@components/layout/use-layout';
import { useLocalForageState } from '@vantage/core-hooks';
import { useMount } from 'ahooks';

export const PrivacyVersion = '2504';

export const useShowPrivacyModal = () => {
  const [privacyState, updatePrivacyState] = useLocalForageState<{
    version: string;
  }>('[LocalStorageKey] PrivacyState', { version: '0' });

  const show = () => {
    if (showWelcomeSession) {
      updatePrivacyState({ version: PrivacyVersion });
      return false;
    }

    return privacyState!.version < PrivacyVersion;
  };

  return { show };
};

export const usePrivacy = () => {
  const [_, updatePrivacyState] = useLocalForageState<{
    version: string;
  }>('[LocalStorageKey] PrivacyState', { version: '0' });

  useItemLoadStatus('d');

  useMount(() => {
    updatePrivacyState({ version: PrivacyVersion });
  });
};
