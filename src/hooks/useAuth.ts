import { useCallback, useState } from 'react';
import { AuthState } from '../types/studio';
import { setAuthToken, studioApi } from '../lib/api';

const INITIAL_AUTH: AuthState = {
  mode: 'local',
  token: null,
  user: null,
  needsSetup: false,
  passcodeOverride: false,
};

export function useAuth() {
  const [auth, setAuth] = useState<AuthState>(INITIAL_AUTH);

  const applyAuthStatus = useCallback(
    (status: {
      authenticated: boolean;
      user: AuthState['user'];
      needsSetup: boolean;
      passcodeOverride: boolean;
    }) => {
      setAuth((prev) => ({
        ...prev,
        needsSetup: status.needsSetup,
        passcodeOverride: status.passcodeOverride,
        mode: status.authenticated ? 'authenticated' : 'local',
        user: status.user,
      }));
    },
    []
  );

  const handleAuthSuccess = useCallback(
    (token: string, user: NonNullable<AuthState['user']>) => {
      setAuthToken(token);
      setAuth({
        mode: 'authenticated',
        token,
        user,
        needsSetup: false,
        passcodeOverride: false,
      });
    },
    []
  );

  const handleLogout = useCallback(async () => {
    await studioApi.logout();
    setAuthToken(null);
    setAuth((prev) => ({
      ...prev,
      mode: 'local',
      token: null,
      user: null,
    }));
  }, []);

  return {
    auth,
    setAuth,
    applyAuthStatus,
    handleAuthSuccess,
    handleLogout,
  };
}
