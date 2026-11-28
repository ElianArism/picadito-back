import { LoginUser } from "../../domain/login-user.domain.js";
import { AuthRepository, PasswordVerifier, SessionIssuer } from "../ports/auth.ports.js";

export class LoginUseCase {
  constructor(
    private readonly repository: AuthRepository,
    private readonly verifier: PasswordVerifier,
    private readonly sessionIssuer: SessionIssuer,
  ) {}

  async execute({ email, password }: LoginUser) {
    try {
      const user = await this.repository.findUserByEmail(email);

      if (!user) {
        throw new Error("User with this email does not exists.");
      }

      const verifyResult = this.verifier.verify(password, user.password);

      if (!verifyResult) {
        throw new Error("Incorrect user password.");
      }

      return user;
    } catch (error: any) {
      console.log("[Auth Module] Error: " + (error.message ?? "Unknown"));
      throw error;
    }
  }
}
