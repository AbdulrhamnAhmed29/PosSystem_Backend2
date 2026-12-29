import "dotenv/config";
import cors from "cors";
import express from "express";
import { ZodError } from "zod";
import { connectDb } from "./config/db.js";
import { AuthRoutes } from "./auth/routes.js";
import { AppError } from "./errors/Error.js";
import userRouter from "./features/users/routes.js";
import tenantRouter from "./features/tenants/routes.js";
import categoryRouter from "./features/categories/routes.js";
import brandRouter from "./features/brands/routes.js";


export const app = express();
app.use(express.json());
app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);
app.use("/api/auth", AuthRoutes);
app.use("/api/users", userRouter);
app.use("/api/tenants", tenantRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/brands", brandRouter);


app.use((error, req, res, next) => {
    if (error instanceof ZodError) {
        return res.status(400).json({
            message: "Invalid request body",
            errors: error.issues.map(({ path, message }) => ({
                field: path.join("."),
                message,
            })),
        });
    }
    if (error instanceof AppError) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
    }
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
});

export const startServer = async () => {
  await connectDb();

  const port = process.env.PORT;
  return app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};