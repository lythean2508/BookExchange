import { useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { authApi } from '../api/authApi';
import { useLoginSession } from '../hooks/useLoginSession';
import type { AuthTokenResponse, GoogleAuthResponse, GoogleRegistrationOffer, GoogleRegisterRequest } from '../types';
import { GoogleSignIn } from './GoogleSignIn';
import { GoogleProfileForm } from './GoogleProfileForm';

type Props = {
  disabled?: boolean;
  rememberMe?: boolean;
  signup?: boolean;
  onBusyChange?: (busy: boolean) => void;
  onComplete: (session: AuthTokenResponse) => void;
};

export function GoogleEntry({ disabled, rememberMe, signup, onBusyChange, onComplete }: Props) {
  const navigate = useNavigate();
  const establishSession = useLoginSession();
  const [offer, setOffer] = useState<GoogleRegistrationOffer>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const processing = useRef(false);

  async function finish(response: GoogleAuthResponse) {
    if ('registrationToken' in response) {
      setOffer(response);
      return;
    }
    if ('verificationEmail' in response) {
      navigate(ROUTES.AUTH.VERIFY_OTP, {
        state: { email: response.verificationEmail, googleRegistration: true },
      });
      return;
    }
    onComplete(await establishSession(response, rememberMe));
  }

  async function run(action: () => Promise<GoogleAuthResponse>) {
    if (processing.current || disabled) return;
    processing.current = true;
    setBusy(true);
    onBusyChange?.(true);
    setError(undefined);
    try {
      await finish(await action());
    } catch (failure) {
      const info = failure as { message?: string; status?: number; statusCode?: number };
      if (info.status === 410 || info.statusCode === 410) setOffer(undefined);
      setError(info.message || 'Không thể tiếp tục với Google. Vui lòng thử lại.');
    } finally {
      processing.current = false;
      setBusy(false);
      onBusyChange?.(false);
    }
  }

  const register = (event: FormEvent<HTMLFormElement>, profile: GoogleRegisterRequest) => {
    event.preventDefault();
    void run(async () => (await authApi.registerGoogle(profile)).data);
  };

  return (
    <div className="space-y-3">
      {offer ? (
        <GoogleProfileForm key={offer.registrationToken} offer={offer} disabled={disabled || busy}
          onRegister={register} onCancel={() => { setOffer(undefined); setError(undefined); }} />
      ) : (
        <GoogleSignIn signup={signup} disabled={disabled || busy}
          onCredential={input => run(async () => (await authApi.loginGoogle(input)).data)} />
      )}
      {busy && <p className="text-sm text-text-muted" role="status">Đang xử lý tài khoản Google…</p>}
      {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
    </div>
  );
}
