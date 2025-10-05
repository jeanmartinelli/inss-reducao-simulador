import app from "./app.js";
import dotenv from "dotenv";
dotenv.config();

const PORT = process.env.PORT || 4000;

const server = app.listen(PORT, () => {
  console.log(`✅ API rodando em http://localhost:${PORT}`);
});

// Encerrar corretamente no Windows
process.on("SIGTERM", () => {
  console.log("🛑 Encerrando servidor (SIGTERM)");
  process.exit(0);
});
process.on("SIGINT", () => {
  console.log("🛑 Encerrando servidor (SIGINT)");
  process.exit(0);
});