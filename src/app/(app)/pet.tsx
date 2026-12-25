import { useAuth } from '@/features/auth/auth-provider';
import { useCouple } from '@/features/couple/couple-provider';
import { useDismissNotificationsForPath } from '@/features/notifications/hooks';
import { AdoptPet } from '@/features/pet/components/adopt-pet';
import { PetView } from '@/features/pet/components/pet-view';
import { usePet } from '@/features/pet/hooks';
import { QueryState } from '@/shared/ui/query-state';
import { Screen } from '@/shared/ui/screen';

export default function PetScreen() {
  useDismissNotificationsForPath('/pet');
  const { session } = useAuth();
  const { couple } = useCouple();
  const query = usePet(couple?.id);
  const userId = session?.user.id;

  const names = Object.fromEntries(
    (couple?.members ?? []).map((member) => [
      member.user_id,
      member.profile?.display_name || 'Tu pareja',
    ]),
  );

  return (
    <Screen withTopInset={false} avoidKeyboard>
      <QueryState query={query} errorTitle="No se pudo cargar la mascota">
        {(pet) =>
          pet && userId ? <PetView pet={pet} userId={userId} names={names} /> : <AdoptPet />
        }
      </QueryState>
    </Screen>
  );
}
