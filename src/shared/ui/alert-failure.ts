import { Alert } from 'react-native';

import { RETRY_HINT } from '@/shared/utils/failure-message';

export function alertFailure(whatFailed: string) {
  Alert.alert(whatFailed, RETRY_HINT);
}
