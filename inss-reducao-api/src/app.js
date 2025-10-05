import express from "express";
import cors from "cors";
import vauRoutes from "./routes/vauRoutes.js";
import leadRoutes from "./routes/leadRoutes.js";
import morgan from "morgan";

const app = express();
app.use(morgan("dev"));

app.use(cors());
app.use(express.json());

app.use("/api", vauRoutes);
app.use("/api/leads", leadRoutes);

export default app;
