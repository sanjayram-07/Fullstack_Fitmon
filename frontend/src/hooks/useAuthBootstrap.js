import { useEffect } from 'react';
import useAuthStore from '../store/useAuthStore';

export default function useAuthBootstrap() {
  const bootstrapFromStorage = useAuthStore((state) => state.bootstrapFromStorage);

  useEffect(() => {
    bootstrapFromStorage();
  }, [bootstrapFromStorage]);
}
