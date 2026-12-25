import { router } from 'expo-router';
import { CalendarHeart, LogOut, PawPrint } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useAuth } from '@/features/auth/auth-provider';
import { AccountSecurityCard } from '@/features/auth/components/account-security-card';
import { useSignOut } from '@/features/auth/hooks';
import { PartnerCard } from '@/features/couple/components/partner-card';
import { StorageUsageCard } from '@/features/couple/components/storage-usage-card';
import { useCouple } from '@/features/couple/couple-provider';
import { unregisterThisDevice, useNotificationsAllowed } from '@/features/notifications/hooks';
import { NotificationPrefsCard } from '@/features/profile/components/notification-prefs-card';
import { PersonColorCard } from '@/features/profile/components/person-color-card';
import { ProfileCard } from '@/features/profile/components/profile-card';
import { useProfile } from '@/features/profile/hooks';
import { spacing } from '@/shared/theme';
import { Card } from '@/shared/ui/card';
import { ListRow } from '@/shared/ui/list-row';
import { Screen } from '@/shared/ui/screen';
import { SectionHeader } from '@/shared/ui/section-header';

export default function SettingsScreen() {
  const { session, userId } = useAuth();
  const { people, partnerName, refetch: refetchCouple } = useCouple();
  const { data: profile } = useProfile(userId);
  const notificationsAllowed = useNotificationsAllowed();
  const signOut = useSignOut();
  const email = session?.user.email;

  function leave() {
    if (signOut.isPending) return;
    unregisterThisDevice().finally(() => signOut.mutate());
  }

  return (
    <Screen avoidKeyboard withTopInset={false}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ProfileCard profile={profile} email={email} />
        <PartnerCard />
        {people.me && (
          <PersonColorCard
            userId={userId}
            value={people.me.color}
            partnerColor={people.partner?.color ?? null}
            partnerName={partnerName}
            onSaved={refetchCouple}
          />
        )}
        <View style={styles.section}>
          <SectionHeader title="General" />
          <Card style={styles.menu}>
            <ListRow
              icon={CalendarHeart}
              title="Fechas importantes"
              description="Aniversarios, cumpleaños y más"
              onPress={() => router.push('/dates')}
            />
            <ListRow
              icon={PawPrint}
              title="Perrita"
              description="Cuídenla entre los dos"
              onPress={() => router.push('/pet')}
            />
          </Card>
        </View>
        <StorageUsageCard />
        {profile && <NotificationPrefsCard profile={profile} isAllowed={notificationsAllowed} />}
        {email && <AccountSecurityCard currentEmail={email} />}
        <Card style={styles.menu}>
          <ListRow
            icon={LogOut}
            title="Cerrar sesión"
            description={signOut.isPending ? 'Cerrando sesión' : undefined}
            tone="danger"
            showChevron={false}
            onPress={leave}
          />
        </Card>
      </ScrollView>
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
  menu: {
    paddingVertical: spacing.sm,
  },
});
