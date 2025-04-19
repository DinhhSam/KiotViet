import { save, load, remove } from '../../utils/storage';
import { STORAGE_KEYS } from './storageKeys';
import type { AuthToken, AuthUser } from '../types/authUser'; 

// User
export const saveUser = (user: AuthUser) => save(STORAGE_KEYS.AUTH_USER, user);
export const getCurrentUser = (): AuthUser | null => load(STORAGE_KEYS.AUTH_USER);
export const removeUser = () => remove(STORAGE_KEYS.AUTH_USER);

// Token
export const saveAuthToken = (token: AuthToken) => save(STORAGE_KEYS.AUTH_TOKEN, token);
export const getAuthToken = (): AuthToken | null => load(STORAGE_KEYS.AUTH_TOKEN);
export const removeAuthToken = () => remove(STORAGE_KEYS.AUTH_TOKEN);
