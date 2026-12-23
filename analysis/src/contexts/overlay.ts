import { createContext, useContext, useSyncExternalStore } from 'react';

type FixedOverlay = 'lena';
type Listener = () => void;

const listeners = new Set<Listener>();
const visibleFixedOverlays = new Set<FixedOverlay>();

const overlay = {
  isFixedVisible: (id: FixedOverlay) => visibleFixedOverlays.has(id),
  setFixedVisible: (_id: FixedOverlay, _visible: boolean): void => undefined,
  setImpl: (impl: {
    setFixedVisible: (id: FixedOverlay, visible: boolean) => void;
  }) => {
    overlay.setFixedVisible = impl.setFixedVisible;
  },
  subscribe: (listener: Listener) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  updateFixedVisible: (id: FixedOverlay, visible: boolean) => {
    if (visibleFixedOverlays.has(id) === visible) return;
    if (visible) visibleFixedOverlays.add(id);
    else visibleFixedOverlays.delete(id);
    listeners.forEach((listener) => listener());
  },
};

export const OverlayContext = createContext(overlay);

export const useFixedOverlay = (id: FixedOverlay) => {
  const { isFixedVisible, subscribe } = useContext(OverlayContext);
  return useSyncExternalStore(subscribe, () => isFixedVisible(id));
};
