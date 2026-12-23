import { useClick } from '@components/app-event/use-click';
import { useTooltipControl } from '@hooks/useTooltipControl';
import { ExtendButtonBase, TooltipProps } from '@vantage/ampersand-ui';
import IconButton, { IconButtonProps, IconButtonTypeMap } from '@vantage/ampersand-ui/IconButton';
import { forwardRef, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { WidgetTooltip } from '../tooltip';

interface WidgetIconButtonProps extends MetricsProps {
  tooltipProps: Omit<TooltipProps, 'children' | 'open' | 'title'> & {
    title?: Exclude<TooltipProps['title'], string>;
    titleKey?: string;
  };
}

export const WidgetIconButton = forwardRef<
  HTMLButtonElement,
  IconButtonProps<any, WidgetIconButtonProps>
>(function WidgetIconButton(
  {
    children,
    disabled,
    id = 'unknown',
    metricsProps,
    tooltipProps: { title, titleKey, ...tooltip },
    ...rest
  },
  ref
) {
  const target = useRef<HTMLButtonElement>(null);
  const { t } = useTranslation();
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
  titleKey = titleKey ?? 'invalidKey';

  const { handleClose, handleOpen, open } = useTooltipControl({ disabled });

  return (
    <WidgetTooltip
      title={title ?? t(titleKey)}
      {...tooltip}
      onClose={handleClose}
      onOpen={handleOpen}
      open={open}
      ref={ref}
    >
      <IconButton
        {...rest}
        data-dd-action-name={t(titleKey, { lng: 'en' })}
        disabled={disabled}
        id={id}
        ref={target}
      >
        {children}
      </IconButton>
    </WidgetTooltip>
  );
}) as unknown as ExtendButtonBase<IconButtonTypeMap<WidgetIconButtonProps>>;
