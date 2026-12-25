import { useLocalSearchParams } from 'expo-router';
import { ImageOff } from 'lucide-react-native';

import { useAuth } from '@/features/auth/auth-provider';
import { useCouple } from '@/features/couple/couple-provider';
import { useDismissNotificationsForPath } from '@/features/notifications/hooks';
import { PhotoViewer } from '@/features/photos/components/photo-viewer';
import { usePhoto } from '@/features/photos/hooks';
import { ReactionBar } from '@/features/reactions/components/reaction-bar';
import { ItemState } from '@/shared/ui/query-state';

export default function PhotoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  useDismissNotificationsForPath(id ? `/photos/${id}` : undefined);
  const { userId } = useAuth();
  const { partnerName, memberName } = useCouple();
  const query = usePhoto(id);

  return (
    <ItemState
      query={query}
      errorTitle="No se pudo cargar la foto"
      missing={{ icon: ImageOff, title: 'Esta foto ya no existe' }}
    >
      {(photo) => (
        <PhotoViewer
          photo={photo}
          authorName={memberName(photo.uploaded_by)}
          footer={
            <ReactionBar
              target={{ kind: 'photo', id: photo.id, coupleId: photo.couple_id }}
              userId={userId}
              partnerName={partnerName}
            />
          }
        />
      )}
    </ItemState>
  );
}
