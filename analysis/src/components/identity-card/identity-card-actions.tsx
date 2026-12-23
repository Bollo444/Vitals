import { CardActions } from '@vantage/ampersand-ui';
import { useWinRTNetwork } from '@vantage/core-hooks';
import { Button } from '@widgets/index';
import { useCreation } from 'ahooks';
import { useTranslation } from 'react-i18next';

import { useIdentity } from './use-identity';

export const IdentityCardActions = () => {
  const { onPrimaryClick, onSecondaryClick, orderStatus } = useIdentity();
  const { t } = useTranslation();
  const { online } = useWinRTNetwork();
  const transKey = useCreation(() => {
    return orderStatus === 'NOTACTIVATED'
      ? 'smartLock.activate'
      : 'identity.tryNow';
  }, [orderStatus]);

  return (
    <CardActions sx={{ mt: 1, p: 0 }}>
      <Button
        aria-label={
          transKey === 'smartLock.activate'
            ? t('a11y.smartLock.activate', {
                productName: 'Lenovo Identity Advisor',
              })
            : t('a11y.identity.tryNow')
        }
        data-dd-action-name={t(transKey, { lng: 'en' }) + ' on identity card'}
        disabled={!online}
        id={
          orderStatus === 'NOTACTIVATED'
            ? 'identity-activateButton'
            : 'identity-tryNowV2Button'
        }
        onClick={onPrimaryClick}
        size="small"
        sx={{ textTransform: 'none' }}
        transProps={{ i18nKey: transKey }}
        variant="fill"
      />
      <Button
        aria-label={t('a11y.identity.learnMore')}
        data-dd-action-name={
          t('learnMoreSentenceCase', { lng: 'en' }) + ' on identity card'
        }
        id="identity-learnMoreButton"
        onClick={onSecondaryClick}
        size="small"
        sx={{
          color: 'text.secondary',
          px: {
            lg: 0,
            xl: 2,
            xs: 2,
          },
          textTransform: 'none',
        }}
        transProps={{ i18nKey: 'learnMoreSentenceCase' }}
        variant="ghost"
      />
    </CardActions>
  );
};
