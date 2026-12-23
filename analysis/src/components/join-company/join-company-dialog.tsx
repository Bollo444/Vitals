import { DialogActions, DialogContent } from '@vantage/ampersand-ui';

interface JoinCompanyDialogProps {
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export const JoinCompanyDialog = ({
  actions,
  children,
}: JoinCompanyDialogProps) => (
  <>
    <DialogContent
      sx={{
        p: 3,
        pb: actions ? 2 : 3,
      }}
    >
      {children}
    </DialogContent>
    {actions ? (
      <DialogActions
        sx={{
          gap: 2,
          justifyContent: 'flex-end',
          pb: 3,
          px: 3,
        }}
      >
        {actions}
      </DialogActions>
    ) : null}
  </>
);
