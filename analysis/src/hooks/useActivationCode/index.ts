import { sendAddinSettingContract } from '@vantage/core-bridge';
import { useRef } from 'react';

interface ActivatedFeature {
  code: string;
  feature: string;
}

const ContractPayload = {
  Component: 'VantageActivationFeature',
  Key: 'ActivatedFeatures',
  UserName: 'VantageWebApp',
};

const useActivationCode = () => {
  const activatedFeatures = useRef<ActivatedFeature[]>([]);

  const getCache: () => Promise<ActivatedFeature[]> = () =>
    sendAddinSettingContract('ReadSetting', ContractPayload).then((result) => {
      if (result?.Value) {
        try {
          activatedFeatures.current = JSON.parse(
            result.Value as unknown as string
          );
          return activatedFeatures.current;
        } catch (e) {
          return [];
        }
      } else {
        return [];
      }
    });

  const getActivatedFeatures = () =>
    getCache().then((res) => res.map((i) => i.feature));

  const getFeatureByCode = (code: string) =>
    getCache().then((res) => res.find((i) => i.code === code)?.feature || null);

  const updateActivationFeaturesCache = (features: ActivatedFeature[]) => {
    activatedFeatures.current = [...activatedFeatures.current, ...features];

    const activationPayload = {
      Component: 'VantageActivationFeature',
      Key: 'ActivatedFeatures',
      UserName: 'VantageWebApp',
      Value: JSON.stringify(activatedFeatures.current),
    };
    return sendAddinSettingContract('WriteSetting', activationPayload);
  };

  const setCertificate = (cert: string) => {
    const certificatePayload = {
      Component: 'VantageActivationFeature',
      Key: 'ActivationCertificate',
      UserName: 'VantageWebApp',
      Value: cert,
    };
    return sendAddinSettingContract('WriteSetting', certificatePayload);
  };

  const getCertificate = () => {
    const certificatePayload = {
      Component: 'VantageActivationFeature',
      Key: 'ActivationCertificate',
      UserName: 'VantageWebApp',
    };
    return sendAddinSettingContract('ReadSetting', certificatePayload)
      .then((result) => {
        if (result?.Value) {
          return result.Value as unknown as string;
        }
        return null;
      })
      .catch(() => null);
  };

  return {
    getActivatedFeatures,
    getCertificate,
    getFeatureByCode,
    setCertificate,
    updateActivationFeaturesCache,
  };
};

export { useActivationCode };
