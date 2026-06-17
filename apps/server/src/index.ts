import dotenv from "dotenv";
dotenv.config();

import { app } from "./app.js";
import { prisma } from "./lib/prisma.js";

const start = async () => {
  try {
    const port = Number(process.env.PORT) || 5000;

    await app.listen({
      port,
      host: "0.0.0.0",
    });

    app.log.info(`Server running on port ${port}`);

    // Keep Neon DB alive — free tier suspends after 5 min
    setInterval(
      async () => {
        try {
          await prisma.$queryRaw`SELECT 1`;
        } catch (e) {
          app.log.debug({ e }, "DB keep-alive ping failed");
        }
      },
      4 * 60 * 1000,
    );
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
};

start();
