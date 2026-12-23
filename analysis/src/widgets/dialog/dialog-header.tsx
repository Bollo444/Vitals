import CloseIcon from '@mui/icons-material/Close';
import { DialogTitle, Grid } from '@vantage/ampersand-ui';
import { IconButton } from '@widgets/index';

export interface DialogHeaderProps {
  closeButton?: boolean;
  closeIcon?: React.ReactNode;
  idPrefix: string;
  onClose?: () => void;
  title: string;
}

export const DialogHeader: React.FC<DialogHeaderProps> = ({
  closeButton = true,
  closeIcon,
  idPrefix,
  onClose,
  title,
}: DialogHeaderProps) => {
  return (
    <Grid
      container
      direction="row"
      spacing={3}
      sx={{
        alignItems: 'center',
        flexWrap: 'nowrap',
        justifyContent: 'space-between',
        pl: 3,
        pr: 1.5,
        py: { xs: 1 },
      }}
    >
      <Grid>
        <DialogTitle
          id={`${idPrefix}-title`}
          slotProps={{
            title: {
              sx: {
                whiteSpace: 'normal',
                wordBreak: 'break-word',
              },
            },
          }}
          sx={{
            fontSize: { sm: 'mediumSubject.fontSize', xs: '0.9rem' },
            px: 0,
            py: { sm: 2, xs: 1 },
          }}
        >
          {title}
        </DialogTitle>
      </Grid>
      {closeButton && (
        <Grid size="auto">
          <IconButton
            id={`${idPrefix}-closeButton`}
            onClick={onClose}
            size="small"
            sx={{
              color: 'secondary.contrastText',
            }}
            tooltipProps={{
              titleKey: 'close',
            }}
          >
            {closeIcon ?? <CloseIcon />}
          </IconButton>
        </Grid>
      )}
    </Grid>
  );
};
