import Fastify from "fastify";

const app = Fastify();

app.get("/", async () => {
  return { message: "Server running" };
});

app.listen({
  port: 5000
});