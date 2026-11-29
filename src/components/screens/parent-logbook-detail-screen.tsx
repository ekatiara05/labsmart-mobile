import { router, useLocalSearchParams } from 'expo-router';

import { LogbookDetailScreen } from '@/components/screens/logbook-detail-screen';
import { parseLogbookRoute } from '@/utils/logbook-route';

export function ParentLogbookDetailScreen() {
  const { logbook } = useLocalSearchParams<{ logbook?: string }>();

  return (
    <LogbookDetailScreen
      logbook={parseLogbookRoute(logbook)}
      title="Detail Logbook Anak"
      onBack={() => router.back()}
    />
  );
}
