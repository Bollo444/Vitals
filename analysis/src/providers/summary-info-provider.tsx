import { SummaryInfoContext } from '@contexts/summary-info';
import { useSummaryInfo } from '@hooks/useSummaryInfo';
import { useMount } from 'ahooks';
import { ReactNode } from 'react';

export interface SummaryInfoProviderProps {
  children?: ReactNode;
}

export const SummaryInfoProvider = (props: SummaryInfoProviderProps) => {
  const { children } = props;
  const {
    eventEmitter,
    firstRequest,
    requesting,
    requestParams,
    requestSummaryInfo,
    setFirstRequest,
    setRequesting,
    setSummaryInfo,
    summaryInfo,
  } = useSummaryInfo();

  useMount(() => {
    requestSummaryInfo(requestParams);
  });

  return (
    <SummaryInfoContext.Provider
      value={{
        eventEmitter,
        firstRequest,
        requesting,
        setFirstRequest,
        setRequesting,
        setSummaryInfo,
        summaryInfo,
      }}
    >
      {children}
    </SummaryInfoContext.Provider>
  );
};
