import { requestMultiple, checkMultiple, RESULTS, Permission } from 'react-native-permissions';

export const checkPermission = async (permissions: Permission[]) => {
  const results = await checkMultiple(permissions);
  const keys = Object.keys(results);
  return !keys.some((key) =>
    [RESULTS.BLOCKED, RESULTS.DENIED, RESULTS.UNAVAILABLE].includes(results[key])
  );
};

export const requestPermission = async (permissions: Permission[]) => {
  const results = await requestMultiple(permissions);
  const keys = Object.keys(results);

  return !keys.some((key) =>
    [RESULTS.BLOCKED, RESULTS.DENIED, RESULTS.UNAVAILABLE].includes(results[key])
  );
};
