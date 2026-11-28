import express from "express";
import { authController } from "./modules/auth/auth.module.js";

export const server = express();

server.use(express.json());

server.get("/health", (req, res) => {
  res.send("<h1> Server is up! </h1>");
});

server.post("/auth/sign-up", authController.signUpUser);
server.post("/auth/login", authController.loginUser);
