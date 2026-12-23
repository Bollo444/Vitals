import { GlobalContext } from '@contexts/global';
import { getMessagingPreference } from '@vantage/core-bridge';
import {
  MessageSetting,
  setMessagingPreference,
} from '@vantage/core-bridge/src/_genericMessage';
import { useMount, useUpdateEffect } from 'ahooks';
import { isEmpty } from 'es-toolkit/compat';
import { noop } from 'es-toolkit/function';
import { useContext, useState } from 'react';

export const useMessaging = () => {
  const { hyp } = useContext(GlobalContext);
  const [available, setAvailable] = useState<boolean>(false);
  const [appFeatures, setAppFeatures] = useState<boolean>(false);
  const [marketing, setMarketing] = useState<boolean>(false);
  const [actionTriggered, setActionTriggered] = useState<boolean>(false);
  const marketingMessagesEnabled =
    (hyp['PreferenceMarketingMessages'] as boolean) ?? true;
  const valueToBoolean = [false, true, false];

  useMount(() => {
    getMessagingPreference('en')
      .then((res: MessageSetting[]) => {
        if (isEmpty(res)) return;
        res.forEach((item) => {
          if (item.id === 'AppFeatures') {
            setAppFeatures(valueToBoolean[item.settingValue]);
          } else if (item.id === 'Marketing') {
            setMarketing(valueToBoolean[item.settingValue]);
          } else if (item.id === 'ActionTriggered') {
            setActionTriggered(valueToBoolean[item.settingValue]);
          }
        });

        setAvailable(true);
      })
      .catch(noop);
  });

  useUpdateEffect(() => {
    setMessagingPreference([
      {
        id: 'AppFeatures',
        settingValue: appFeatures ? 1 : 2,
      } as MessageSetting,
    ]);
  }, [appFeatures]);

  useUpdateEffect(() => {
    setMessagingPreference([
      {
        id: 'Marketing',
        settingValue: marketing ? 1 : 2,
      } as MessageSetting,
    ]);
  }, [marketing]);

  useUpdateEffect(() => {
    setMessagingPreference([
      {
        id: 'ActionTriggered',
        settingValue: actionTriggered ? 1 : 2,
      } as MessageSetting,
    ]);
  }, [actionTriggered]);

  return {
    actionTriggered,
    appFeatures,
    available,
    marketing,
    marketingMessagesEnabled,
    setActionTriggered,
    setAppFeatures,
    setMarketing,
  };
};
