import { useCouple } from '@/features/couple/couple-provider';
import { useDismissNotificationsForPath } from '@/features/notifications/hooks';
import { AdoptPet } from '@/features/pet/components/adopt-pet';
import { PetView } from '@/features/pet/components/pet-view';
import { usePet } from '@/features/pet/hooks';
import { QueryState } from '@/shared/ui/query-state';
import { Screen } from '@/shared/ui/screen';

export default function PetScreen() {
  useDismissNotificationsForPath('/pet');
  const { couple, people } = useCouple();
  const query = usePet(couple?.id);

  return (
    <Screen withTopInset={false} avoidKeyboard>
      <QueryState query={query} errorTitle="No se pudo cargar la mascota">
        {(pet) => (pet ? <PetView pet={pet} people={people} /> : <AdoptPet />)}
      </QueryState>
    </Screen>
  );
}
