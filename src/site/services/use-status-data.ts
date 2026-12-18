'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { serviceNavigationConfig } from '../../data/service-navigation';
import type { StatusApiResponse, StatusData } from '../../data/service-status';
import { useI18n } from '../providers/i18n';
import { createDemoStatusData } from './status-demo';

interface StatusDataState {
  data?: StatusData;
  error?: string;
  loading: boolean;
  refreshing: boolean;
  passwordRequired: boolean;
}

interface StoredStatusData {
  savedAt: number;
  data: StatusData;
}

const STATUS_CACHE_KEY = 'elexvx-status-data-v1';
const STATUS_CACHE_MAX_AGE_MS = 10 * 60 * 1000;
const STATUS_REQUEST_TIMEOUT_MS = 10_000;
const MILLISECONDS_PER_SECOND = 1000;

const statusCacheKey = (historyDays: number) => `${STATUS_CACHE_KEY}-${historyDays}`;

const readStoredStatusData = (historyDays: number): StatusData | undefined => {
  try {
    const value = window.localStorage.getItem(statusCacheKey(historyDays));
    if (!value) return undefined;
    const stored = JSON.parse(value) as StoredStatusData;
    if (!stored.data || Date.now() - stored.savedAt > STATUS_CACHE_MAX_AGE_MS) {
      window.localStorage.removeItem(statusCacheKey(historyDays));
      return undefined;
    }
    return stored.data;
  } catch {
    return undefined;
  }
};

const storeStatusData = (data: StatusData, historyDays: number) => {
  try {
    window.localStorage.setItem(statusCacheKey(historyDays), JSON.stringify({ savedAt: Date.now(), data }));
  } catch {
    // A cached snapshot is optional when storage is unavailable.
  }
};

async function parseResponse(response: Response): Promise<StatusApiResponse> {
  try {
    return (await response.json()) as StatusApiResponse;
  } catch (error) {
    console.warn('status.response.invalid_json', error instanceof Error ? error.message : String(error));
    return { code: response.status, message: '服务状态接口返回了无效响应', source: 'api' };
  }
}

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

const createRequestSignal = (controller: AbortController): AbortSignal =>
  typeof AbortSignal.any === 'function' && typeof AbortSignal.timeout === 'function'
    ? AbortSignal.any([controller.signal, AbortSignal.timeout(STATUS_REQUEST_TIMEOUT_MS)])
    : controller.signal;

export function useStatusData(historyDays: number) {
  const { t } = useI18n();
  const [state, setState] = useState<StatusDataState>({
    loading: true,
    refreshing: false,
    passwordRequired: false,
  });
  const mountedRef = useRef(true);
  const requestIdRef = useRef(0);
  const activeControllerRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    activeControllerRef.current?.abort();
    const controller = new AbortController();
    activeControllerRef.current = controller;
    const requestId = ++requestIdRef.current;
    const isLatest = () => mountedRef.current && requestId === requestIdRef.current;

    setState((current) => ({
      ...current,
      error: undefined,
      loading: current.data ? false : true,
      refreshing: Boolean(current.data),
    }));

    try {
      const response = await fetch(`/api/status/?days=${historyDays}`, {
        cache: 'no-store',
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
        signal: createRequestSignal(controller),
      });
      const payload = await parseResponse(response);
      if (!isLatest()) return;

      if ((!response.ok || !payload.data) && process.env.NODE_ENV === 'development') {
        const demoData = createDemoStatusData(historyDays);
        setState({ data: demoData, loading: false, refreshing: false, passwordRequired: false });
        return;
      }

      if (!response.ok || !payload.data) {
        if (response.status === 401 && payload.passwordRequired) {
          setState({ loading: false, refreshing: false, passwordRequired: true });
          return;
        }
        throw new Error(t(payload.message || '无法获取服务状态'));
      }

      storeStatusData(payload.data, historyDays);
      setState({ data: payload.data, loading: false, refreshing: false, passwordRequired: false });
    } catch (error) {
      if (controller.signal.aborted || !isLatest()) return;
      if (process.env.NODE_ENV === 'development') {
        setState({
          data: createDemoStatusData(historyDays),
          loading: false,
          refreshing: false,
          passwordRequired: false,
        });
        return;
      }
      setState((current) => ({
        ...current,
        error: error instanceof Error ? t(error.message) : t('无法获取服务状态'),
        loading: false,
        refreshing: false,
      }));
    }
  }, [historyDays, t]);

  const login = useCallback(
    async (password: string) => {
      const passwordHash = await sha256Hex(password);
      const response = await fetch('/api/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordHash }),
        signal: typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(STATUS_REQUEST_TIMEOUT_MS) : undefined,
      });
      const payload = await parseResponse(response);
      if (!response.ok) throw new Error(t(payload.message || '登录失败'));
      await load();
    },
    [load, t]
  );

  useEffect(() => {
    mountedRef.current = true;
    // Restore browser data after hydration so the initial render matches the export.
    const storedData = readStoredStatusData(historyDays);
    if (storedData) {
      setState({ data: storedData, loading: false, refreshing: true, passwordRequired: false });
    }
    void load();
    const timer = window.setInterval(
      () => void load(),
      serviceNavigationConfig.status.refreshIntervalSeconds * MILLISECONDS_PER_SECOND
    );
    return () => {
      mountedRef.current = false;
      activeControllerRef.current?.abort();
      window.clearInterval(timer);
    };
  }, [historyDays, load]);

  return { ...state, login, refresh: load };
}
