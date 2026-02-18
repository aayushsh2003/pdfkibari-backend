import express from "express";
import cors from "cors";
import pdfRoutes from "./routes/pdfRoutes.js";

const app = express();

app.use(cors({
  origin: "*"
}));
app.use(express.json());

app.use("/api/pdf", pdfRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "Backend running 🚀" });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});