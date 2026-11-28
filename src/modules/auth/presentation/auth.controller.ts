import type { Request, Response } from "express";
import { LoginUseCase } from "../application/use-cases/login.use-case.js";
import type { SignUpUseCase } from "../application/use-cases/sign-up.use-case.js";

export class AuthController {
  constructor(
    private readonly signUp: SignUpUseCase,
    private readonly login: LoginUseCase,
  ) {}

  async signUpUser(req: Request, res: Response) {
    const signUpPayload = req.body;

    try {
      const result = await this.signUp.execute(signUpPayload);
      res.json(result);
    } catch (error) {
      console.log(error);
      res.status(500).json({ error: "Something went wrong" });
    }
  }

  async loginUser(req: Request, res: Response) {
    const signInPayload = req.body;

    try {
      const result = await this.login.execute(signInPayload);
      res.json(result);
    } catch (error) {
      console.log(error);
      res.status(500).json({ error: "Something went wrong" });
    }
  }
}
