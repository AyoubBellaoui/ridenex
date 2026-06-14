import { useEffect } from 'react';
import { router } from 'expo-router';
import { useAuthStore } from '../store/authStore';
import Loader from '../components/ui/Loader';

export default function IndexScreen() {
  const { isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated) {
      router.replace('/(main)/home');
    } else {
      router.replace('/(auth)/welcome');
    }
  }, [isAuthenticated, isLoading]);

  return <Loader fullScreen />;
}
