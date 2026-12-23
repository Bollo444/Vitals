import type { BetaFeatureInstallStatus } from '@hooks/useBetaFeatures/use-beta-program';
import type { SlotProps } from '@hooks/useSlot';

import { withItemView } from '@components/app-event';
import { withAppEventContext } from '@components/app-event/event-context';
import { useAppLoad } from '@hooks/useAppLoad';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined';
import ScienceIcon from '@mui/icons-material/Science';
import {
  Box,
  Card,
  CircularProgress,
  type CreateSlotsAndSlotProps,
  Grid,
  Stack,
  SvgIcon,
  type SxProps,
  type Theme,
  Typography,
} from '@vantage/ampersand-ui';
import Chip from '@vantage/ampersand-ui/Chip';
import resolveComponentProps from '@mui/utils/resolveComponentProps';
import { useMinQuery } from '@vantage/core-hooks';
import {
  CardActionArea,
  Switch,
  Tooltip,
  Button as WidgetButton,
} from '@widgets/index';
import { SectionTitle } from '@widgets/title';
import { noop } from 'es-toolkit/compat';
import { ElementType, MouseEventHandler, ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { FeatureCardProps, useUtilities } from './use-utilities';

interface FeatureCardBaseOwnerState {
  disabled?: boolean;
}
type FeatureCardBaseProps = FeatureCardBaseSlotsAndSlotProps & {
  action: MouseEventHandler<HTMLElement>;
  actionAreaDisabled?: boolean;
  caption: string;
  disabled?: boolean;
  icon: ElementType;
  id: string;
  pageName: string;
  titleKey: string;
};

interface FeatureCardBaseSlots {
  afterCaption: ElementType;
  caption: ElementType;
  cardActionArea: ElementType;
  icon: ElementType;
  root: ElementType;
  stack: ElementType;
  title: ElementType;
  topBadge: ElementType;
}

type FeatureCardBaseSlotsAndSlotProps = CreateSlotsAndSlotProps<
  FeatureCardBaseSlots,
  {
    afterCaption: SlotProps<ElementType, object, FeatureCardBaseOwnerState>;
    caption: SlotProps<ElementType, object, FeatureCardBaseOwnerState>;
    cardActionArea: SlotProps<ElementType, object, FeatureCardBaseOwnerState>;
    icon: SlotProps<ElementType, object, FeatureCardBaseOwnerState>;
    root: SlotProps<ElementType, object, FeatureCardBaseOwnerState>;
    stack: SlotProps<ElementType, object, FeatureCardBaseOwnerState>;
    title: SlotProps<ElementType, object, FeatureCardBaseOwnerState>;
    topBadge: SlotProps<ElementType, object, FeatureCardBaseOwnerState>;
  }
>;

const FragmentSlot = ({ children }: { children?: ReactNode }) => (
  <>{children}</>
);
type StatusButtonColor = 'info' | 'secondary' | 'success' | 'warning';

const INSTALL_STATUS_CONFIG: Record<
  BetaFeatureInstallStatus,
  { color: StatusButtonColor; labelKey: string }
> = {
  activated: { color: 'success', labelKey: 'betaProgram.activated' },
  installFailed: { color: 'warning', labelKey: 'retry' },
  installing: { color: 'info', labelKey: 'installing' },
};

const StatusIcon = ({ status }: { status: BetaFeatureInstallStatus }) => {
  const sx = { color: 'inherit' };

  if (status === 'installing') {
    return <CircularProgress size={14} sx={sx} thickness={5} />;
  }
  if (status === 'installFailed') {
    return <ErrorOutlineIcon fontSize="small" sx={sx} />;
  }
  return <CheckCircleIcon fontSize="small" sx={sx} />;
};

const StatusButton = ({
  color,
  id,
  labelKey,
  startIcon,
  sx,
}: {
  color: StatusButtonColor;
  id: string;
  labelKey: string;
  startIcon?: ReactNode;
  sx?: SxProps<Theme>;
}) => {
  return (
    <WidgetButton
      disabled
      id={id}
      startIcon={startIcon}
      sx={[
        (theme) => ({
          '&.Amp-disabled': {
            backgroundColor: {
              info: theme.vars.palette.info.infoOverlay,
              secondary: theme.vars.palette.secondary.secondaryOverlay,
              success: theme.vars.palette.success.successOverlay,
              warning: theme.vars.palette.warning.warnOverlay,
            }[color],
            color: theme.vars.palette.textIcon.primary,
            ...theme.applyStyles('dark', {
              backgroundColor: theme.vars.palette[color].main,
              color: theme.colorSchemes.dark?.palette.getContrastText(
                theme.colorSchemes.dark.palette[color].main
              ),
            }),
          },
          fontSize: 12,
          height: 32,
          mb: 1.5,
          minWidth: 0,
          mt: 0.5,
          px: 1.5,
        }),
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
      transProps={{ i18nKey: labelKey }}
      variant="fill"
    />
  );
};

const InstallStatusButton = ({
  id,
  status = 'activated',
}: {
  id: string;
  status?: BetaFeatureInstallStatus;
}) => {
  const { color, labelKey } = INSTALL_STATUS_CONFIG[status];

  return (
    <StatusButton
      color={color}
      id={`${id}InstallStatus-button`}
      labelKey={labelKey}
      startIcon={<StatusIcon status={status} />}
    />
  );
};

const FeatureCardBase = ({
  action,
  actionAreaDisabled,
  caption,
  disabled,
  icon,
  id,
  pageName,
  slotProps = {},
  slots = {},
  titleKey,
}: FeatureCardBaseProps) => {
  const { t } = useTranslation();
  const title = t(titleKey);
  const ownerState = { disabled };
  const RootSlot = slots.root ?? Card;
  const TopBadgeSlot = slots.topBadge ?? FragmentSlot;
  const CardActionAreaSlot = slots.cardActionArea ?? CardActionArea;
  const StackSlot = slots.stack ?? Stack;
  const IconSlot = slots.icon ?? SvgIcon;
  const TitleSlot = slots.title ?? SectionTitle;
  const CaptionSlot = slots.caption ?? Typography;
  const AfterCaptionSlot = slots.afterCaption ?? FragmentSlot;
  const rootSlotProps = resolveComponentProps(slotProps.root, ownerState) ?? {};
  const topBadgeSlotProps =
    resolveComponentProps(slotProps.topBadge, ownerState) ?? {};
  const cardActionAreaSlotProps =
    resolveComponentProps(slotProps.cardActionArea, ownerState) ?? {};
  const stackSlotProps =
    resolveComponentProps(slotProps.stack, ownerState) ?? {};
  const iconSlotProps = resolveComponentProps(slotProps.icon, ownerState) ?? {};
  const titleSlotProps =
    resolveComponentProps(slotProps.title, ownerState) ?? {};
  const captionSlotProps =
    resolveComponentProps(slotProps.caption, ownerState) ?? {};
  const afterCaptionSlotProps =
    resolveComponentProps(slotProps.afterCaption, ownerState) ?? {};
  return (
    <RootSlot
      {...rootSlotProps}
      sx={[
        (theme: Theme) => ({
          ':has(.Amp-focusVisible)': {
            outline: `2px solid ${theme.vars.palette.action.focusRing}`,
            outlineOffset: '2px',
          },
          backgroundColor: disabled ? 'action.hover' : 'surfaces.container',
        }),
        rootSlotProps.sx ?? false,
      ]}
    >
      <CardActionAreaSlot
        {...cardActionAreaSlotProps}
        data-dd-action-name={t(title, { lng: 'en' })}
        disabled={actionAreaDisabled ?? disabled}
        id={`${pageName}${id}Card-button`}
        metricsProps={{ v: id }}
        onClick={action}
        sx={cardActionAreaSlotProps.sx}
      >
        {topBadgeSlotProps.children && (
          <TopBadgeSlot {...topBadgeSlotProps}>
            {topBadgeSlotProps.children}
          </TopBadgeSlot>
        )}
        <StackSlot
          {...stackSlotProps}
          direction="column"
          sx={[{ alignItems: 'center' }, stackSlotProps.sx ?? false]}
        >
          <IconSlot
            {...iconSlotProps}
            component={icon}
            sx={[
              { color: 'primary.main', fontSize: 48 },
              iconSlotProps.sx ?? false,
            ]}
          />
          <TitleSlot
            {...titleSlotProps}
            sx={[
              {
                color: 'text.primary',
                overflow: 'hidden',
                textAlign: 'center',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                width: '80%',
              },
              titleSlotProps.sx ?? false,
            ]}
            title={title}
          >
            {titleSlotProps.children ?? title}
          </TitleSlot>
          <CaptionSlot
            {...captionSlotProps}
            align="center"
            sx={[
              {
                color: 'text.secondary',
                display: '-webkit-box',
                height: '40px',
                mx: 2,
                overflow: 'hidden',
                WebkitBoxOrient: 'vertical',
                WebkitLineClamp: 2,
              },
              captionSlotProps.sx ?? false,
            ]}
            title={caption}
            variant="regularBody"
          >
            {captionSlotProps.children ?? caption}
          </CaptionSlot>
          {afterCaptionSlotProps.children && (
            <AfterCaptionSlot {...afterCaptionSlotProps}>
              {afterCaptionSlotProps.children}
            </AfterCaptionSlot>
          )}
        </StackSlot>
      </CardActionAreaSlot>
    </RootSlot>
  );
};

const FeatureCardImpl = ({
  action,
  badge,
  caption,
  icon,
  id,
  pageName,
  titleKey,
}: FeatureCardProps) => {
  return (
    <FeatureCardBase
      action={action}
      caption={caption}
      icon={icon}
      id={id}
      pageName={pageName}
      slotProps={{
        cardActionArea: { sx: { py: 4 } },
        root: { sx: { position: 'relative' } },
        topBadge: {
          children: badge && (
            <Chip
              color="success"
              label={badge}
              sx={{
                borderRadius: 0,
                position: 'absolute',
                right: 12,
                top: 12,
              }}
            />
          ),
        },
      }}
      titleKey={titleKey}
    />
  );
};

const BetaFeatureCardImpl = ({
  action,
  actionAreaDisabled,
  caption,
  disabled,
  icon,
  iconDisabled,
  id,
  pageName,
  statusCaption,
  statusContent,
  titleKey,
}: FeatureCardProps) => {
  return (
    <FeatureCardBase
      action={action}
      actionAreaDisabled={actionAreaDisabled}
      caption={caption}
      disabled={disabled}
      icon={icon}
      id={id}
      pageName={pageName}
      slotProps={{
        afterCaption: {
          children: (
            <>
              {statusContent}
              {statusCaption && (
                <Typography variant="regularHelper">{statusCaption}</Typography>
              )}
            </>
          ),
        },
        caption: { sx: { mb: 2 } },
        cardActionArea: { sx: { height: 1, position: 'relative', py: 2 } },
        icon: {
          sx: { color: iconDisabled ? 'action.disabled' : 'primary.main' },
        },
        root: {
          sx: {
            height: 1,
          },
        },
        stack: { sx: { height: 1 } },
      }}
      titleKey={titleKey}
    />
  );
};

const FeatureCard = withItemView(FeatureCardImpl, {
  usePost: useAppLoad,
});

const BetaFeatureCard = withItemView(BetaFeatureCardImpl, {
  usePost: useAppLoad,
});

const UtilitiesImpl = ({
  name,
  rootRouteId,
}: {
  name: string;
  rootRouteId: RouteID;
}) => {
  const {
    allFeaturesExpired,
    betaCardAction,
    betaCards,
    betaSwitchDisabled,
    betaSwitchLabel,
    cards,
    hasAvailableBetaFeatures,
    onBetaProgramToggle,
    online,
    showActivateNow,
    waitlistState,
  } = useUtilities(name, rootRouteId);
  const { t } = useTranslation();
  const upperSM = useMinQuery('sm');
  const upperMD = useMinQuery('md');
  const showSwitchLabel = waitlistState ? upperMD : upperSM;
  const subtitleTooltip = upperSM
    ? undefined
    : `${t('betaProgram.subtitle.p1')}\n\n${t('betaProgram.subtitle.p2').replace(/<\/?0>/g, '')}`;

  const showBetaFeature =
    hasAvailableBetaFeatures &&
    (showActivateNow || betaCards.length > 0 || allFeaturesExpired || !online);

  const renderBetaContent = () => {
    if (!online) {
      return (
        <Typography sx={{ pl: 2 }} variant="regularSubject">
          {t('betaProgram.offlineTip')}
        </Typography>
      );
    }

    if (allFeaturesExpired && !betaCards.length) {
      return (
        <Stack sx={{ width: 1 }}>
          <Card
            sx={{
              alignItems: 'center',
              display: 'flex',
              justifyContent: 'center',
              minHeight: 220,
            }}
          >
            <Stack sx={{ alignItems: 'center', px: 3, py: 4 }}>
              <Box
                sx={{
                  alignItems: 'center',
                  borderRadius: 4,
                  display: 'flex',
                  justifyContent: 'center',
                  mb: 2,
                  p: 2,
                }}
              >
                <SvgIcon
                  component={AutoAwesomeIcon}
                  sx={{ color: 'primary.main', fontSize: 40 }}
                />
              </Box>
              <Typography sx={{ fontWeight: 600 }} variant="regularSubject">
                {t('betaProgram.allExpired.title')}
              </Typography>
              <Typography
                align="center"
                sx={{ color: 'text.secondary', mt: 1 }}
                variant="regularBody"
              >
                {t('betaProgram.allExpired.description')}
              </Typography>
            </Stack>
          </Card>
        </Stack>
      );
    }

    if (!betaCards.length) {
      return (
        <Grid
          container
          sx={{
            alignItems: 'center',
            height: '100%',
            justifyContent: 'center',
          }}
        >
          <CircularProgress size={40} thickness={2} />
        </Grid>
      );
    }

    return (
      <Grid container spacing={3} sx={{ my: 3 }}>
        {betaCards.map((card) => {
          const isExpired = !card.available;
          const statusContent = isExpired ? (
            <StatusButton
              color="secondary"
              id={`${card.id}ExpiredStatus-button`}
              labelKey="warranty.expired"
              sx={(theme) => ({
                '&.Amp-disabled': {
                  backgroundColor: theme.vars.palette.action.disabledBackground,
                },
              })}
            />
          ) : (
            <InstallStatusButton id={card.id} status={card.installStatus} />
          );

          return (
            <Grid key={card.id} size={{ lg: 3, sm: 6, xs: 12 }}>
              <BetaFeatureCard
                action={card.disabled ? noop : betaCardAction(card)}
                actionAreaDisabled={card.disabled && !isExpired}
                caption={card.caption}
                icon={card.icon}
                iconDisabled={isExpired}
                id={card.id}
                pageName={name}
                statusCaption={card.statusCaption}
                statusContent={statusContent}
                titleKey={card.titleKey}
              />
            </Grid>
          );
        })}
      </Grid>
    );
  };

  return (
    <Box>
      <Grid container spacing={3}>
        {cards.map(
          (card) =>
            card.visible && (
              <Grid key={card.id} size={{ lg: 3, sm: 6, xs: 12 }}>
                <FeatureCard
                  action={card.action}
                  badge={card.badge}
                  caption={card.caption}
                  icon={card.icon}
                  id={card.id}
                  pageName={name}
                  titleKey={card.titleKey}
                />
              </Grid>
            )
        )}
      </Grid>
      {showBetaFeature && (
        <>
          <Grid container sx={{ alignItems: 'center', my: 3, pl: 2 }}>
            <Typography sx={{ color: 'text.secondary' }} variant="mediumSubject">
              {t('betaProgram.header')}
            </Typography>
            {upperSM && (
              <Chip
                color="success"
                icon={<ScienceIcon fontSize="small" />}
                label={<Typography sx={{ fontSize: 12 }}>Beta</Typography>}
                sx={{ borderRadius: 0, height: 24, ml: 3, mt: 0.5 }}
              />
            )}
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center', ml: 'auto' }}
            >
              {showSwitchLabel && (
                <Typography variant="regularBody">{betaSwitchLabel}</Typography>
              )}
              <Tooltip
                disableFocusListener={showSwitchLabel}
                disableHoverListener={showSwitchLabel}
                disableTouchListener={showSwitchLabel}
                title={betaSwitchLabel}
              >
                <Switch
                  checked={!showActivateNow}
                  disabled={betaSwitchDisabled}
                  id="betaProgram-Switch"
                  metricsProps={{ v: showActivateNow }}
                  onChange={onBetaProgramToggle}
                  slotProps={{
                    input: showSwitchLabel
                      ? { 'aria-label': betaSwitchLabel }
                      : undefined,
                  }}
                />
              </Tooltip>
            </Stack>
          </Grid>
          <Stack spacing={1} sx={{ mb: 1, pl: 2, pr: 2 }}>
            <Typography
              aria-label={subtitleTooltip}
              sx={{ color: 'text.secondary' }}
              title={subtitleTooltip}
              variant="regularBody"
            >
              {t(`betaProgram.subtitle.p1${upperSM ? '' : '.prefix'}`)}
            </Typography>
            {upperSM && (
              <Typography sx={{ color: 'text.secondary' }} variant="regularBody">
                <Trans i18nKey="betaProgram.subtitle.p2">
                  <Typography
                    component="span"
                    sx={{ fontWeight: 700 }}
                    variant="regularBody"
                  />
                </Trans>
              </Typography>
            )}
          </Stack>
          {!showActivateNow && renderBetaContent()}
        </>
      )}
    </Box>
  );
};

export const Utilities = withItemView(
  withAppEventContext(UtilitiesImpl, {
    parent: 'UtilitiesPage',
  }),
  {
    usePost: useAppLoad,
  }
);
