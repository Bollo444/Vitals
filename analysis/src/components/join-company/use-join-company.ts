import { useDialog } from '@hooks/useDialog';
import { sendContract } from '@vantage/core-bridge';
import { useMount } from 'ahooks';
import { useState } from 'react';

import { JoinCompanyFailDialog } from './join-company-fail-dialog';
import { JoinCompanyLoadingDialog } from './join-company-loading-dialog';
import { JoinCompanySuccessDialog } from './join-company-success-dialog';

const CONTRACT = {
  command: 'MakeRequest',
  contract: 'Vantage2Udc',
};

const DEFAULT_TENANT_NAME = 'LenovoAutoclaimed';

const UDC_SUCCESS_RESPONSE_CODES = new Set(['200', '201', '202']);

const isJoinedCompany = (tenantName?: unknown) =>
  typeof tenantName === 'string' &&
  tenantName !== '' &&
  tenantName !== DEFAULT_TENANT_NAME;

const isSuccessResponseCode = (responseCode?: string) => {
  if (!responseCode) {
    return false;
  }
  return UDC_SUCCESS_RESPONSE_CODES.has(String(responseCode));
};

const DELAYTIME = 1000;

const waitForMinimumDelay = async (startTime: number) => {
  const responseTime = Date.now() - startTime;
  const remainingDelay = DELAYTIME - responseTime;

  if (remainingDelay <= 0) {
    return;
  }

  await new Promise((resolve) => {
    setTimeout(resolve, remainingDelay);
  });
};

const hasErrorCode = (
  error: unknown
): error is {
  errorcode?: unknown;
} => {
  return typeof error === 'object' && error !== null && 'errorcode' in error;
};

export const useJoinCompany = () => {
  const dialog = useDialog();
  const [verificationCode, setVerificationCode] = useState('');
  const [joinRequestLoadingStatus, setJoinRequestLoadingStatus] =
    useState(false);
  const [verificationCodeError, setVerificationCodeError] = useState(false);
  const [displayTextArea, setDisplayTextArea] = useState(false);
  const [joined, setJoined] = useState(false);

  const [pageLoadingStatus, setPageLoadingStatus] = useState(true);

  const [serverTimeOut, setServerTimeOut] = useState(false);

  const openJoinCompanyLoadingDialog = () => {
    dialog
      .openDialog(JoinCompanyLoadingDialog, {
        dialogProps: {
          'aria-describedby': 'joinCompany-loadingDescription',
          'aria-labelledby': 'joinCompany-loadingTitle',
          maxWidth: 'xs',
          slotProps: {
            paper: {
              sx: {
                width: 530,
              },
            },
          },
        },
        disableClose: true,
      })
      .catch(() => undefined);
  };

  const openJoinCompanyFailDialog = () => {
    dialog
      .openDialog(JoinCompanyFailDialog, {
        childrenProps: {
          onRetry: retryJoinCompany,
        },
        dialogProps: {
          'aria-labelledby': 'joinCompany-failTitle',
          maxWidth: 'sm',
          slotProps: {
            paper: {
              sx: {
                width: 530,
              },
            },
          },
        },
      })
      .catch(() => undefined);
  };

  const openJoinCompanySuccessDialog = () => {
    dialog
      .openDialog(JoinCompanySuccessDialog, {
        dialogProps: {
          'aria-labelledby': 'joinCompany-successTitle',
          maxWidth: 'sm',
          slotProps: {
            paper: {
              sx: {
                width: 530,
              },
            },
          },
        },
      })
      .catch(() => undefined);
  };

  const handleJoin = () => {
    setDisplayTextArea(true);
  };

  const retryJoinCompany = () => {
    JoinCompanyHandle();
  };

  const joinCancelHandle = () => {
    setDisplayTextArea(false);
    setVerificationCodeError(false);
    setVerificationCode('');
  };

  const retryJoinCompanyStatus = () => {
    setPageLoadingStatus(true);
    setServerTimeOut(false);
    getJoinCompanyStatus();
  };

  const getJoinCompanyStatus = async () => {
    const now = Date.now();
    setPageLoadingStatus(true);
    try {
      const result = await sendContract({
        ...CONTRACT,
        payload: {
          command: 'Get-UdcStatus',
          timeout: 6000,
        },
      });
      await waitForMinimumDelay(now);
      const data = JSON.parse(result.responseData) as {
        tenantName?: unknown;
      };
      setJoined(isJoinedCompany(data.tenantName));
      setServerTimeOut(false);
    } catch {
      await waitForMinimumDelay(now);
      setServerTimeOut(true);
      setJoined(false);
    } finally {
      setPageLoadingStatus(false);
    }
  };

  const JoinCompanyHandle = async () => {
    setJoinRequestLoadingStatus(true);
    setVerificationCodeError(false);
    openJoinCompanyLoadingDialog();
    try {
      const response = await sendContract({
        ...CONTRACT,
        payload: {
          command: 'Invoke-ProvisionCodeRegistration',
          data: {
            provisionCode: verificationCode,
          },
          timeout: 20000,
        },
      });
      const result = JSON.parse(response.responseData);

      const provisioningSuccess = isSuccessResponseCode(
        result?.provisioningResponseCode
      );

      const registerSuccess = isSuccessResponseCode(
        result?.registerResponseCode
      );

      const isSuccess =
        provisioningSuccess &&
        registerSuccess &&
        result?.registeredViaProvisionCode === 'true';

      dialog.closeDialog();

      if (isSuccess) {
        setJoined(isSuccess);
        setDisplayTextArea(false);
        setVerificationCodeError(false);
        openJoinCompanySuccessDialog();
      } else {
        setVerificationCodeError(true);
      }
    } catch (error: unknown) {
      dialog.closeDialog();
      if (hasErrorCode(error) && error.errorcode === 6) {
        setVerificationCodeError(true);
        return;
      }
      openJoinCompanyFailDialog();
    } finally {
      setJoinRequestLoadingStatus(false);
    }
  };

  useMount(() => {
    getJoinCompanyStatus();
  });

  return {
    displayTextArea,
    handleJoin,
    joinCancelHandle,
    JoinCompanyHandle,
    joined,
    joinRequestLoadingStatus,
    pageLoadingStatus,
    retryJoinCompany,
    retryJoinCompanyStatus,
    serverTimeOut,
    setJoined,
    setVerificationCode,
    setVerificationCodeError,
    verificationCode,
    verificationCodeError,
  };
};
