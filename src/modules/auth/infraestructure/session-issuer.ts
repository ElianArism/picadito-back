import { SessionIssuer as SessionIssuerPort } from "../application/ports/auth.ports.js";
export class SessionIssuer implements SessionIssuerPort {
  constructor() {}

  issue(userId: string): Promise<string> {
    throw new Error("Method not implemented.");
  }
}
