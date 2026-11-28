import type { SignUpUser } from "../../domain/sign-up-user.domain.js";

export interface AuthRepository {
  findUserByEmail(email: string): Promise<SignUpUser | null>;
  createUser(payload: SignUpUser): Promise<string>;
}

export interface PasswordVerifier {
  hash(password: string): string;
  verify(password: string, storedHash: string): boolean;
}

export interface SessionIssuer {
  issue(userId: string): Promise<string>;
}
