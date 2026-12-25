import { LogOut } from 'lucide-react-native';

import { Button } from '@/shared/ui/button';

import { useSignOut } from '../hooks';

export function SignOutButton() {
  const signOut = useSignOut();

  return (
    <Button
      title="Cerrar sesión"
      variant="ghost"
      icon={LogOut}
      onPress={() => signOut.mutate()}
      loading={signOut.isPending}
    />
  );
}
