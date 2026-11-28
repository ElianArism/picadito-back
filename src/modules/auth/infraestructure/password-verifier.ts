import { PasswordVerifier as PasswordVerifierPort } from "../application/ports/auth.ports.js";

export class PasswordVerifier implements PasswordVerifierPort {
  hash(password: string): string {
    throw new Error("Method not implemented.");
  }

  verify(password: string, storedHash: string): boolean {
    return password === storedHash;
  }
}
