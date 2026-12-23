import { useClick } from '@components/app-event/use-click';
import { useTooltipControl } from '@hooks/useTooltipControl';
import { Button, ButtonProps, TooltipProps } from '@vantage/ampersand-ui';
import { forwardRef, useRef } from 'react';
import { Trans, TransProps, useTranslation } from 'react-i18next';

import { WidgetTooltip } from '../tooltip';

export type WidgetButtonProps = ButtonProps &
  MetricsProps & {
    tooltipProps?: Omit<TooltipProps, 'children' | 'open' | 'title'> & {
      title?: Exclude<TooltipProps['title'], string>;
      titleKey?: string;
    };
  } & {
    transProps: Omit<TransProps<string>, 'children'>;
  };

export const WidgetButton = forwardRef<HTMLButtonElement, WidgetButtonProps>(
  function WidgetButton(
    {
      children,
      disabled,
      id = 'unknown',
      metricsProps,
      tooltipProps,
      transProps,
      ...rest
    },
    ref
  ) {
    const target = useRef<HTMLButtonElement>(null);
    const { t } = useTranslation();
    const { i18nKey } = transProps;
    useClick({
      appEventOptions: {
        event: 'feature-click',
        id,
        ...metricsProps,
      },
      useEventListenerOptions: {
        target,
      },
    });

    const { title, titleKey, ...tooltip } = tooltipProps ?? {};
    const finalTitle = title ?? (titleKey ? t(titleKey) : false);
    const isTitleValid = finalTitle !== false;

    const { handleClose, handleOpen, open } = useTooltipControl({ disabled });

    const buttonContent = (
      <Button
        data-dd-action-name={i18nKey ? t(i18nKey, { lng: 'en' }) : undefined}
        {...rest}
        disabled={disabled}
        id={id}
        ref={target}
      >
        <Trans {...transProps}>{children}</Trans>
      </Button>
    );

    return isTitleValid ? (
      <WidgetTooltip
        title={finalTitle}
        {...tooltip}
        onClose={handleClose}
        onOpen={handleOpen}
        open={open}
        ref={ref}
      >
        {buttonContent}
      </WidgetTooltip>
    ) : (
      buttonContent
    );
  }
);
