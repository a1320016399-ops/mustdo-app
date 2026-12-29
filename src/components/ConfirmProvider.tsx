import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  tone?: 'primary' | 'danger';
}

type ConfirmFunction = (options: ConfirmOptions) => Promise<boolean>;

interface ConfirmRequest extends ConfirmOptions {
  resolve: (value: boolean) => void;
}

const ConfirmContext = createContext<ConfirmFunction | null>(null);

export function useConfirm(): ConfirmFunction {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error('useConfirm 必须在 ConfirmProvider 内使用');
  }
  return context;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<ConfirmRequest | null>(null);
  const requestRef = useRef<ConfirmRequest | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const messageId = useId();

  const open = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      requestRef.current?.resolve(false);
      const next = { ...options, resolve };
      requestRef.current = next;
      setRequest(next);
    });
  }, []);

  const close = useCallback((result: boolean) => {
    const current = requestRef.current;
    if (!current) return;
    requestRef.current = null;
    setRequest(null);
    current.resolve(result);
  }, []);

  const value = useMemo(() => open, [open]);

  useEffect(() => {
    if (!request) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => {
      if (request.tone === 'danger') cancelRef.current?.focus();
      else confirmRef.current?.focus();
    }, 40);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(false);
        return;
      }
      if (event.key !== 'Tab' || !cardRef.current) return;

      const focusable = Array.from(
        cardRef.current.querySelectorAll<HTMLElement>('button:not([disabled])'),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [request, close]);

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      {request
        ? createPortal(
            <div className="confirm-layer">
              <div className="confirm-backdrop" onClick={() => close(false)} />
              <div
                ref={cardRef}
                className="confirm-card"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={request.message ? messageId : undefined}
              >
                <h2 id={titleId} className="confirm-title">
                  {request.title}
                </h2>
                {request.message ? (
                  <p id={messageId} className="confirm-message">
                    {request.message}
                  </p>
                ) : null}
                <div className="confirm-actions">
                  <button
                    ref={cancelRef}
                    type="button"
                    className="confirm-button secondary"
                    onClick={() => close(false)}
                  >
                    {request.cancelText ?? '取消'}
                  </button>
                  <button
                    ref={confirmRef}
                    type="button"
                    className={`confirm-button ${request.tone === 'danger' ? 'danger' : 'primary'}`}
                    onClick={() => close(true)}
                  >
                    {request.confirmText ?? '确定'}
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </ConfirmContext.Provider>
  );
}
