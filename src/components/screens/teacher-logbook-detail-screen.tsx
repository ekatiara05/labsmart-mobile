import { useLocalSearchParams, router } from 'expo-router';

import { LogbookDetailScreen } from '@/components/screens/logbook-detail-screen';
import { parseLogbookRoute } from '@/utils/logbook-route';

export function TeacherLogbookDetailScreen() {
  const { logbook } = useLocalSearchParams<{ logbook?: string }>();

  return (
    <LogbookDetailScreen
      logbook={parseLogbookRoute(logbook)}
      title="Detail Riwayat"
      onBack={() => router.back()}
    />
  );
}
