import mongoose from "mongoose";
import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

export async function connectDB() {
  const uri = process.env.DATABASE_URL;

  if (!uri) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env and fill it in.",
    );
  }

  mongoose.set("strictQuery", true);

  try {
    await mongoose.connect(uri);
  } catch (err) {
    if (err.code === "ECONNREFUSED" && err.syscall === "querySrv") {
      throw new Error(
        "Could not resolve the MongoDB Atlas SRV DNS record (querySrv ECONNREFUSED).",
      );
    }
    throw err;
  }

  console.log(`[db] connected -> ${mongoose.connection.name}`);

  mongoose.connection.on("error", (err) => {
    console.error("[db] connection error:", err.message);
  });
}
