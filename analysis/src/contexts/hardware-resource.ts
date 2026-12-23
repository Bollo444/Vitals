import type { EventEmitter } from 'ahooks/lib/useEventEmitter';
import { createContext } from 'react';

export interface MemoryUsage {
  totalSizeInBytes: number;
  avaliableSize: number;
}

type AuthenticationType =
  | 'ihv'
  | 'none'
  | 'open80211'
  | 'rsna'
  | 'rsnaPsk'
  | 'sharedKey80211'
  | 'unknown'
  | 'wpa'
  | 'wpaNone'
  | 'wpaPsk';

type EncryptionType =
  | 'ccmp'
  | 'ihv'
  | 'none'
  | 'rsnUseGroup'
  | 'tkip'
  | 'unknown'
  | 'wep'
  | 'wep40'
  | 'wep104'
  | 'wpaUseGroup';

type ConnectivityLevel =
  | 'constrainedInternetAccess'
  | 'internetAccess'
  | 'localAccess'
  | 'none';

type NetworkCategory = '' | 'authenticated' | 'private' | 'public';

export interface NetworkInfo {
  name: string;
  isWlan: boolean;
  authenticationType: AuthenticationType;
  encryptionType: EncryptionType;
  connectivityLevel: ConnectivityLevel;
  category: NetworkCategory;
  signalBars: number;
  speed: number;
  uploadSpeedBps: number;
  downloadSpeedBps: number;
}

export interface Gpu {
  name: string;
  utilization: number;
}

export interface HardwareResourcePayload {
  memoryUsage: MemoryUsage;
  cpuGhz: number;
  cpuLoad: number;
  gpu: Gpu;
  networks: NetworkInfo[];
}

export interface Cpu {
  ghz: number;
  load: number;
}

export const HardwareResourceContext = createContext(
  null as unknown as {
    cpuEvent: EventEmitter<Cpu>;
    memoryEvent: EventEmitter<MemoryUsage>;
    gpuEvent: EventEmitter<Gpu>;
    networkEvent: EventEmitter<NetworkInfo[]>;
  }
);
