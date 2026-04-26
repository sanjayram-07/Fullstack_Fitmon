import { create } from 'zustand';

const DUMMY_EMAIL = 'test@gmail.com';
const DUMMY_AUTH_STORAGE_KEY = 'fitmon_dummy_auth';

const createDummyUser = (email = DUMMY_EMAIL) => ({
  uid: 'dummy-user',
  email,
  role: 'trainee',
  displayName: 'Test User',
});

const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  initialized: false,
  error: '',
  setAuthState: ({ user, token }) =>
    set({
      user,
      token,
      isLoading: false,
      initialized: true,
      error: '',
    }),
  clearAuthState: () =>
    set({
      user: null,
      token: null,
      isLoading: false,
      initialized: true,
      error: '',
    }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error, isLoading: false, initialized: true }),

  signInDummy: (email = DUMMY_EMAIL) => {
    const user = createDummyUser(email);
    const token = 'dummy-token';

    try {
      window.localStorage.setItem(DUMMY_AUTH_STORAGE_KEY, JSON.stringify({ user, token }));
    } catch {
      // Ignore storage failures (private mode, disabled storage, etc.)
    }

    get().setAuthState({ user, token });
  },

  signOut: () => {
    try {
      window.localStorage.removeItem(DUMMY_AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage failures.
    }

    get().clearAuthState();
  },

  bootstrapFromStorage: () => {
    set({ isLoading: true });

    try {
      const raw = window.localStorage.getItem(DUMMY_AUTH_STORAGE_KEY);
      if (!raw) {
        get().clearAuthState();
        return;
      }

      const parsed = JSON.parse(raw);
      if (parsed?.user && parsed?.token) {
        get().setAuthState({ user: parsed.user, token: parsed.token });
        return;
      }

      get().clearAuthState();
    } catch {
      get().clearAuthState();
    }
  },
}));

export default useAuthStore;
