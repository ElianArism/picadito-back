import { server } from "./app.js";

const PORT: number = Number(process.env.PORT ?? 3000);

server.listen(PORT, () => {
  console.log(`Server is up on PORT: ${PORT}`);
});
