import { Button, ButtonProps } from '@vantage/ampersand-ui';
import { forwardRef } from 'react';

export const WidgetLoadingButton = forwardRef<HTMLButtonElement, ButtonProps>(
  function WidgetLoadingButton(props, ref) {
    return <Button ref={ref} {...props} loading />;
  }
);
