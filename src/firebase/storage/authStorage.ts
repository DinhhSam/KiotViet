import { save, load, remove } from '../../utils/storage';
import { STORAGE_KEYS } from './storageKeys';
import type { AuthToken, AuthUser } from '../types/authUser'; 
import { User } from 'firebase/types/user';

// User for GoogleLogin
export const saveUserGoogle = (user: AuthUser) => save(STORAGE_KEYS.AUTH_USER, user);
export const getCurrentUserGoogle = (): AuthUser | null => load(STORAGE_KEYS.AUTH_USER);
export const removeUserGoogle = () => remove(STORAGE_KEYS.AUTH_USER);


// User
export const saveUser = (user: User) => save(STORAGE_KEYS.USER, user);
export const getCurrentUserData = (): User | null => load(STORAGE_KEYS.USER);
export const removeUser = () => remove(STORAGE_KEYS.USER);


// Token
export const saveAuthToken = (token: AuthToken) => save(STORAGE_KEYS.AUTH_TOKEN, token);
export const getAuthToken = (): AuthToken | null => load(STORAGE_KEYS.AUTH_TOKEN);
export const removeAuthToken = () => remove(STORAGE_KEYS.AUTH_TOKEN);
