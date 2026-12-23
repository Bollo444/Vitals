import InfoIcon from '@mui/icons-material/Info';
import { Chip } from '@vantage/ampersand-ui';
import { useTranslation } from 'react-i18next';

export const JoinCompanyJoinedAlert = () => {
  const { t } = useTranslation();

  return (
    <Chip
      color="info"
      icon={<InfoIcon fontSize="small" />}
      label={t('joinCompany.status.joined')}
      sx={(theme) => ({
        '& .AmpChip-icon': {
          color: theme.vars.palette.primary.main,
          mr: 0.75,
          p: 0,
        },
        '& .AmpChip-label': {
          fontSize: 14,
          fontWeight: 600,
          lineHeight: 1.5,
          p: 0,
          whiteSpace: 'nowrap',
        },
        alignItems: 'center',
        alignSelf: { sm: 'flex-start', xs: 'stretch' },
        color: theme.vars.palette.text.primary,
        flexShrink: 0,
        px: 1.5,
        py: 0.75,
        ...theme.applyStyles('dark', {
          '& .AmpChip-icon': {
            color: theme.vars.palette.info.contrastText,
          },
          color: theme.vars.palette.info.contrastText,
        }),
      })}
    />
  );
};
