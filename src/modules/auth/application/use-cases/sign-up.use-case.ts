import { SignUpUser } from "../../domain/sign-up-user.domain.js";
import { AuthRepository, PasswordVerifier, SessionIssuer } from "../ports/auth.ports.js";

export class SignUpUseCase {
  constructor(
    private readonly repository: AuthRepository,
    private readonly verifier: PasswordVerifier,
    private readonly sessionIssuer: SessionIssuer,
  ) {}

  async execute(newUserPayload: SignUpUser) {
    try {
      const user = await this.repository.findUserByEmail(newUserPayload.email);

      if (user) {
        throw new Error("User with this email already exists.");
      }

      newUserPayload.password = this.verifier.hash(newUserPayload.password);

      await this.repository.createUser(newUserPayload);

      console.log(`User '${newUserPayload.userName}' created!`);

      return newUserPayload;
    } catch (error: any) {
      console.log("[Auth Module] Error: " + (error.message ?? "Unknown"));
      throw error;
    }
  }
}
