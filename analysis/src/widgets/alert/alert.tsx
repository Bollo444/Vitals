import MuiAlert, {
  type AlertProps as MuiAlertProps,
} from '@vantage/ampersand-ui/Alert';
import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';

export const Alert = forwardRef<HTMLDivElement, MuiAlertProps>((props, ref) => {
  const { t } = useTranslation();
  return <MuiAlert closeText={t('close')} ref={ref} {...props} />;
});
