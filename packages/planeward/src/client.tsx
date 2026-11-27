"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  applyAppearance,
  createPlanewardApp,
  type AppAppearance,
  type AppContext,
  type AppTheme,
} from "@planeward/sdk";

import {
  assertSameOrigin,
  createPlanewardStore,
  fetchWithRetry,
  INITIAL_PLANEWARD_STATE,
  withViewerToken,
  type PlanewardStatus,
  type PlanewardStore,
} from "./store";

export type { PlanewardStatus } from "./store";

/**
 * `can(claims, key)`: whether the viewer token's `permissions` claim lists
 * `key`. Pass the claims your app decodes from the token (for example
 * `useViewerClaims()`); null grants nothing. UI hints only: API routes check
 * the verified claims with `requireViewer(request, { permission })`.
 */
export { can } from "@planeward/sdk";

// One handshake per page lifetime: module scope survives StrictMode's double
// mount and Provider remounts. Created lazily so the server never builds one.
let browserStore: PlanewardStore | null = null;

function getBrowserStore(): PlanewardStore {
  browserStore ??= createPlanewardStore({
    isFramed: () => window.parent !== window,
    createApp: () => createPlanewardApp(),
  });
  return browserStore;
}

const getServerSnapshot = () => INITIAL_PLANEWARD_STATE;

const PlanewardStoreContext = createContext<PlanewardStore | null>(null);

export function PlanewardProvider({ children }: { children: ReactNode }) {
  const store = typeof window === "undefined" ? null : getBrowserStore();
  return (
    <PlanewardStoreContext.Provider value={store}>
      {children}
    </PlanewardStoreContext.Provider>
  );
}

const noopSubscribe = () => () => undefined;
const rejectOnServer = () =>
  Promise.reject(new Error("Viewer tokens are only available in the browser."));

export function usePlaneward(): {
  status: PlanewardStatus;
  error: string | null;
  context: AppContext | null;
  theme: AppTheme;
  appearance: AppAppearance | undefined;
  getToken: () => Promise<string>;
} {
  const store = useContext(PlanewardStoreContext);
  const state = useSyncExternalStore(
    store?.subscribe ?? noopSubscribe,
    store?.getSnapshot ?? getServerSnapshot,
    getServerSnapshot
  );
  return {
    status: state.status,
    error: state.error,
    context: state.context,
    theme: state.theme,
    appearance: state.appearance,
    getToken: store?.getToken ?? rejectOnServer,
  };
}

/**
 * `fetch` for this app's own API with `Authorization: Bearer <viewer token>`.
 * Other headers in `init` are kept. Cross-origin URLs are refused so the
 * token never leaves the app's backend. GET and HEAD are retried twice on a
 * network error or a 502/503/504 (see `fetchWithRetry`).
 */
export function useViewerFetch(): (
  input: string,
  init?: RequestInit
) => Promise<Response> {
  const { getToken } = usePlaneward();
  return useCallback(
    async (input: string, init?: RequestInit) => {
      assertSameOrigin(input, window.location.origin);
      const token = await getToken();
      return fetchWithRetry(
        () => fetch(input, withViewerToken(init, token)),
        init?.method
      );
    },
    [getToken]
  );
}

/**
 * Mirrors the host theme onto `<html data-theme>` and `color-scheme`, and the
 * host's colours, radius and font onto `<html>` as CSS variables (`--primary`,
 * `--radius`, `--font-sans`, …). Without a host appearance nothing is set and
 * `@repo/ui`'s own tokens apply.
 */
export function PlanewardThemeSync(): null {
  const { theme, appearance } = usePlaneward();
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
  }, [theme]);
  // Each call replaces the previous one in place, so a change never drops the
  // font stylesheet in between; clear everything only on unmount.
  useEffect(() => {
    applyAppearance(appearance);
  }, [appearance]);
  useEffect(
    () => () => {
      applyAppearance(undefined);
    },
    []
  );
  return null;
}
