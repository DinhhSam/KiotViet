import { ErrorCode } from './errorCode';

export interface AppError {
  success: false;
  code: ErrorCode;
}
