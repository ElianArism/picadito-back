import express from "express";

export const server = express();

server.use(express.json());

server.get("/health", (req, res) => {
  res.send("<h1> Server is up! </h1>");
});
