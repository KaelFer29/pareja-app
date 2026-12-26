import { useLocalSearchParams } from 'expo-router';
import { ImageOff } from 'lucide-react-native';

import { useAuth } from '@/features/auth/auth-provider';
import { useCouple } from '@/features/couple/couple-provider';
import { useDismissNotificationsForPath } from '@/features/notifications/hooks';
import { PhotoViewer } from '@/features/photos/components/photo-viewer';
import { usePhoto } from '@/features/photos/hooks';
import { ReactionBar } from '@/features/reactions/components/reaction-bar';
import { ReactionStickers } from '@/features/reactions/components/reaction-stickers';
import type { ReactionTarget } from '@/features/reactions/types';
import { ItemState } from '@/shared/ui/query-state';
import { personTape } from '@/shared/utils/person-tape';

export default function PhotoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  useDismissNotificationsForPath(id ? `/photos/${id}` : undefined);
  const { userId } = useAuth();
  const { partnerName, memberName, people } = useCouple();
  const query = usePhoto(id);

  return (
    <ItemState
      query={query}
      errorTitle="No se pudo cargar la foto"
      missing={{ icon: ImageOff, title: 'Esta foto ya no existe' }}
    >
      {(photo) => {
        const target: ReactionTarget = { kind: 'photo', id: photo.id, coupleId: photo.couple_id };
        return (
          <PhotoViewer
            photo={photo}
            author={{
              name: memberName(photo.uploaded_by),
              isMe: photo.uploaded_by === userId,
            }}
            tape={personTape(people, photo.uploaded_by)}
            stickers={<ReactionStickers target={target} />}
            footer={
              <ReactionBar
                target={target}
                userId={userId}
                partnerName={partnerName}
                summaryTone="accent"
              />
            }
          />
        );
      }}
    </ItemState>
  );
}
