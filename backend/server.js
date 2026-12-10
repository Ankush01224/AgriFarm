import express from "express";
import mongoose from "mongoose"
import "dotenv/config.js"
import authRouter from "./routes/auth.js";
import dns from "node:dns";
import cors from "cors";


const app = express();
// create port
const PORT = process.env.PORT||5004;

app.use(express.json());
app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
);
// make api requset and response
app.get("/health",(req,res) => {
    res.status(200).json({status: "ok"});
});

app.use("/api/auth", authRouter);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
  console.error(err);

  const status =
    Number.isInteger(err.status) && err.status >= 400 && err.status < 600
      ? err.status
      : 500;

  const message =
    status === 400
      ? "Invalid request body"
      : status === 413
        ? "Request body too large"
        : "Internal server error";

  res.status(status).json({ message });
});

const dnsServers = process.env.DNS_SERVERS
  ?.split(",")
  .map((server) => server.trim())
  .filter(Boolean);

if (dnsServers?.length) {
  dns.setServers(dnsServers);
}

const startServer = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is missing from backend/.env");
  }

  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB Atlas");

  app.listen(PORT, () => {
    const baseUrl = `http://localhost:${PORT}`;
    console.log(`Server running at ${baseUrl}`);
    console.log(`Health check: ${baseUrl}/health`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start backend:", error);
  process.exit(1);
});