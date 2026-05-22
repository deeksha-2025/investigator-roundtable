import dotenv from "dotenv";
dotenv.config();

import { app } from "./app.js";

const start = async () => {
  try {
    const port = Number(process.env.PORT) || 5000;

    await app.listen({
      port,
      host: "0.0.0.0",
    });

    app.log.info(`Server running on port ${port}`);
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
};

start();
