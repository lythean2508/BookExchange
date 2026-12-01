import { useEffect, useRef, useState } from 'react';
import { authApi } from '../api/authApi';
import type { GoogleCredential } from '../types';

type GoogleIdentity = {
  initialize: (options: {
    client_id: string;
    nonce: string;
    callback: (result: { credential: string }) => void;
    use_fedcm_for_button: boolean;
  }) => void;
  renderButton: (parent: HTMLElement, options: {
    theme: 'outline'; size: 'large'; text: 'signin_with' | 'continue_with' | 'signup_with'; locale: string;
  }) => void;
};

const sdk = () => (window as Window & {
  google?: { accounts: { id: GoogleIdentity } };
}).google?.accounts.id;
let loadingSdk: Promise<GoogleIdentity> | undefined;

function loadGoogle() {
  const ready = sdk();
  if (ready) return Promise.resolve(ready);
  loadingSdk ??= new Promise<GoogleIdentity>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    const timeout = window.setTimeout(fail, 12_000);

    function fail() {
      window.clearTimeout(timeout);
      script.remove();
      reject(new Error('Không tải được nút Google. Vui lòng thử lại.'));
    }

    script.onload = () => {
      const api = sdk();
      if (!api) return fail();
      window.clearTimeout(timeout);
      resolve(api);
    };
    script.onerror = fail;
    document.head.append(script);
  }).catch((error: unknown) => {
    loadingSdk = undefined;
    throw error;
  });
  return loadingSdk;
}

export function GoogleSignIn({ onCredential, disabled, linking = false, signup = false }: {
  onCredential: (input: GoogleCredential) => Promise<unknown>;
  disabled?: boolean;
  linking?: boolean;
  signup?: boolean;
}) {
  const button = useRef<HTMLDivElement>(null);
  const handler = useRef(onCredential);
  const blocked = useRef(disabled);
  useEffect(() => {
    handler.current = onCredential;
    blocked.current = disabled;
  }, [onCredential, disabled]);

  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<'loading' | 'hidden' | 'ready' | 'error'>('loading');

  useEffect(() => {
    const parent = button.current!;
    let active = true;
    let submitted = false;
    async function setup() {
      try {
        const { data } = await authApi.googleChallenge();
        if (!active) return;
        if (!data.clientId || !data.nonce) {
          setStatus('hidden');
          return;
        }
        const google = await loadGoogle();
        if (!active) return;
        const nonce = data.nonce;
        google.initialize({
          client_id: data.clientId,
          nonce,
          use_fedcm_for_button: true,
          callback: async ({ credential }) => {
            if (!active || submitted || blocked.current) return;
            submitted = true;
            try {
              await handler.current({ credential, nonce });
            } catch {
              // Màn hình cha hiển thị lỗi nghiệp vụ.
            } finally {
              if (active) {
                setStatus('loading');
                setAttempt(value => value + 1);
              }
            }
          },
        });
        google.renderButton(parent, {
          theme: 'outline', size: 'large',
          text: signup ? 'signup_with' : linking ? 'continue_with' : 'signin_with', locale: 'vi',
        });
        setStatus('ready');
      } catch {
        if (active) setStatus('error');
      }
    }
    void setup();
    return () => {
      active = false;
      parent.replaceChildren();
    };
  }, [attempt, linking, signup]);

  return (
    <div hidden={status === 'hidden'} className="flex flex-col items-center gap-2">
      <div ref={button} inert={disabled || status !== 'ready'} />
      {status === 'loading' && <p role="status" className="text-xs text-text-muted">Đang tải đăng nhập Google…</p>}
      {status === 'error' && (
        <button type="button" className="ui-text-link" onClick={() => {
          setStatus('loading');
          setAttempt(value => value + 1);
        }}>Tải lại nút Google</button>
      )}
    </div>
  );
}
