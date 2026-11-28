import { AuthRepository as AuthRepositoryPort } from "../application/ports/auth.ports.js";
import { SignUpUser, User } from "../domain/sign-up-user.domain.js";

const UsersMockDb: User[] = [];

export class AuthRepository implements AuthRepositoryPort {
  async findUserByEmail(email: string): Promise<SignUpUser | null> {
    return UsersMockDb.find((u) => u.email === email) ?? null;
  }

  async createUser(payload: SignUpUser): Promise<string> {
    const id = UsersMockDb.length + 1;

    UsersMockDb.push({ ...payload, id });

    return id.toString();
  }
}
