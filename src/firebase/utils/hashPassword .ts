import SHA256 from 'crypto-js/sha256';

export function hashPassword(password: string): string {
  return SHA256(password).toString();
}

export function verifyPassword(inputPassword: string, hashedPassword: string): boolean {
  const inputHash = SHA256(inputPassword).toString();
  return inputHash === hashedPassword;
}
