import { router } from 'expo-router';
import { Settings } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useAuth } from '@/features/auth/auth-provider';
import { UpcomingPlans } from '@/features/calendar/components/upcoming-plans';
import { useEvents } from '@/features/calendar/hooks';
import { CoupleMoods } from '@/features/couple/components/couple-moods';
import { DaysTogetherCard } from '@/features/couple/components/days-together-card';
import { useCouple } from '@/features/couple/couple-provider';
import { useImportantDates } from '@/features/dates/hooks';
import { useDismissNotificationsForPath } from '@/features/notifications/hooks';
import { NudgeCard } from '@/features/nudges/components/nudge-card';
import { PetHome } from '@/features/pet/components/pet-home';
import { usePet } from '@/features/pet/hooks';
import { MoodSheet } from '@/features/profile/components/mood-sheet';
import { useProfile } from '@/features/profile/hooks';
import { spacing } from '@/shared/theme';
import { IconButton } from '@/shared/ui/icon-button';
import { pullToRefresh } from '@/shared/ui/pull-to-refresh';
import { Screen, ScreenHeader } from '@/shared/ui/screen';
import { SectionHeader } from '@/shared/ui/section-header';
import { formatWeekday } from '@/shared/utils/date';
import { withPetBirthday } from '@/shared/utils/pet';

export default function HomeScreen() {
  useDismissNotificationsForPath('/');
  const { userId } = useAuth();
  const { couple, partner, people, partnerName } = useCouple();
  const { data: profile, refetch: refetchProfile } = useProfile(userId);
  const events = useEvents(couple?.id);
  const dates = useImportantDates(couple?.id);
  const { data: pet } = usePet(couple?.id);
  const specials = useMemo(() => withPetBirthday(dates.data, pet), [dates.data, pet]);
  const [moodOpen, setMoodOpen] = useState(false);

  if (!couple) return null;

  function refresh() {
    events.refetch();
    dates.refetch();
    refetchProfile();
  }

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={pullToRefresh(events.isRefetching || dates.isRefetching, refresh)}
      >
        <ScreenHeader
          title={profile?.display_name ? `Hola, ${profile.display_name}` : 'Hola'}
          subtitle={formatWeekday(new Date())}
          action={
            <IconButton
              icon={Settings}
              accessibilityLabel="Ajustes"
              onPress={() => router.push('/settings')}
            />
          }
        />
        <DaysTogetherCard
          coupleId={couple.id}
          startedOn={couple.started_on}
          header={
            <CoupleMoods
              me={profile}
              partner={partner?.profile}
              partnerName={partnerName}
              onPressMe={() => setMoodOpen(true)}
            />
          }
        />
        <NudgeCard coupleId={couple.id} userId={userId} partnerName={partnerName} />
        <PetHome coupleId={couple.id} />
        <View style={styles.section}>
          <SectionHeader
            title="Próximos planes"
            actionLabel="Ver calendario"
            onAction={() => router.push('/calendar')}
          />
          <UpcomingPlans events={events.data ?? []} specials={specials} people={people} />
        </View>
      </ScrollView>

      <MoodSheet
        userId={userId}
        emoji={profile?.mood_emoji ?? null}
        text={profile?.mood_text ?? null}
        partnerName={partnerName}
        visible={moodOpen}
        onClose={() => setMoodOpen(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingBottom: spacing.xl,
  },
  section: {
    gap: spacing.md - spacing.xs,
  },
});
