import { useCallback, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { isRecord } from '@/lib/localStore';

/**
 * State passed between the account screens: where to go once signed in, and
 * the email typed so far (so it doesn't need typing twice).
 */
export type AccountFlowState = {
  from?: string;
  email?: string;
  /** Set once the reset code was entered. */
  verified?: boolean;
};

export function readFlowState(state: unknown): AccountFlowState {
  if (!isRecord(state)) return {};
  return {
    ...(typeof state.from === 'string' && state.from.startsWith('/') ? { from: state.from } : {}),
    ...(typeof state.email === 'string' ? { email: state.email } : {}),
    ...(state.verified === true ? { verified: true } : {}),
  };
}

/** The flow state of the current screen, and a way to go back where sign-in started. */
export function useAccountFlow() {
  const location = useLocation();
  const navigate = useNavigate();
  const flow = readFlowState(location.state);
  const from = flow.from ?? '/';

  const finish = useCallback(() => navigate(from, { replace: true }), [navigate, from]);
  /** Back one screen, or to where sign-in started when the screen was opened directly. */
  const goBack = useCallback(
    () => (location.key === 'default' ? navigate(from) : navigate(-1)),
    [location.key, navigate, from],
  );
  return { flow, from, finish, goBack };
}

/**
 * After a failed submit, moves focus to the first field marked invalid, so
 * keyboard and screen reader users land on it and hear its error.
 */
export function useFocusFirstError(attempt: number) {
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (attempt === 0) return;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [attempt]);
  return formRef;
}
