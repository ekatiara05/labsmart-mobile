import { useState } from 'react';
import { useAuth } from '@/auth/AuthContext';
import { Button } from '@/components/ui';

export function LogoutButton() {
  const { logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
    } catch {
      // Sesi lokal tetap ditutup oleh AuthContext.
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <Button
      title="Keluar"
      onPress={() => void handleLogout()}
      variant="secondary"
      loading={isLoggingOut}
    />
  );
}
