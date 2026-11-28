import { LoginUseCase } from "./application/use-cases/login.use-case.js";
import { SignUpUseCase } from "./application/use-cases/sign-up.use-case.js";
import { AuthRepository } from "./infraestructure/auth.repository.js";
import { PasswordVerifier } from "./infraestructure/password-verifier.js";
import { SessionIssuer } from "./infraestructure/session-issuer.js";
import { AuthController } from "./presentation/auth.controller.js";

const repository = new AuthRepository();
const passwordVerifier = new PasswordVerifier();
const sessionIssuer = new SessionIssuer();

const signUpUseCase = new SignUpUseCase(repository, passwordVerifier, sessionIssuer);
const loginUsecase = new LoginUseCase(repository, passwordVerifier, sessionIssuer);

export const authController = new AuthController(signUpUseCase, loginUsecase);
