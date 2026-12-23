import { OrderDataType } from '@hooks/useSummaryInfo';
import { EventEmitter } from 'ahooks/lib/useEventEmitter';
import { noop } from 'es-toolkit/function';
import { createContext } from 'react';

export interface BatteryWarrantyInfo {
  batteryWarrantyState: BatteryWarrantyState;
  iframeUrl?: string;
  isAvailable?: boolean;
  lastFetchTime: string | undefined;
  mtm: string;
  sbty: {
    duration?: number;
    end: string;
    remainingDays: number;
    remainingMonths: number;
    start: string;
    status: string;
    statusLevel?: string;
    upgrade?: [];
  };
  serverToday: string;
  sn: string;
  tooltipTitle: string;
  type: string;
  warranty: {
    duration?: [];
    end: string;
    remainingDays: number;
    remainingMonths: number;
    start: string;
    status: [];
  };
}

export type BatteryWarrantyState = 'AlmostExpired' | 'Expired' | 'InWarranty';

export interface ResponseWarrantyDataType {
  currentStartDate: string;
  endDate: string;
  maxDuration: number;
  remainingDays: number;
  remainingMonths: number;
  startDate: string;
  systemDate: string;
  warrantyStatusV2:
    | 'in warranty'
    | 'out of warranty'
    | 'reinstatement in progress';
}

export interface ResponseWarrantyDataType {
  currentStartDate: string;
  endDate: string;
  maxDuration: number;
  remainingDays: number;
  remainingMonths: number;
  startDate: string;
  systemDate: string;
  warrantyStatusV2:
    | 'in warranty'
    | 'out of warranty'
    | 'reinstatement in progress';
}

export type SubscribeType = 'Expire' | 'Not-Purchased' | 'Purchased' | null;

export interface SummaryInfo {
  batteryWarrantyInfo: BatteryWarrantyInfo | null;
  smartLockSubscribe: SubscribeType;
  smartPerformanceOrder: null | OrderDataType;
  smartPerformanceSubscribe: SubscribeType;
  warrantyData: null | ResponseWarrantyDataType;
}

export interface SummaryInfoType {
  eventEmitter: EventEmitter<{
    smartLockSubscribe: SubscribeType;
    smartPerformanceSubscribe: SubscribeType;
  }>;
  firstRequest: boolean;
  requesting: boolean;
  setFirstRequest: (requested: boolean) => void;
  setRequesting: (requested: boolean) => void;
  setSummaryInfo: (summaryInfo: SummaryInfo) => void;
  summaryInfo: SummaryInfo;
}

export const defaultSummaryInfo: SummaryInfoType = {
  eventEmitter: new EventEmitter<{
    smartLockSubscribe: SubscribeType;
    smartPerformanceSubscribe: SubscribeType;
  }>(),
  firstRequest: true,
  requesting: true,
  setFirstRequest: noop,
  setRequesting: noop,
  setSummaryInfo: noop,
  summaryInfo: {
    batteryWarrantyInfo: null,
    smartLockSubscribe: null,
    smartPerformanceOrder: null,
    smartPerformanceSubscribe: null,
    warrantyData: null,
  },
};

export const SummaryInfoContext =
  createContext<SummaryInfoType>(defaultSummaryInfo);
