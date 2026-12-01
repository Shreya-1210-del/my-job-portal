import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./utils/db.js";
import userRoute from "./routes/user.route.js";
import companyRoute from "./routes/company.route.js";
import jobRoute from "./routes/job.route.js";
import applicationRoute from "./routes/application.route.js";

dotenv.config({});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.join(__dirname, "../frontend/dist");
const isProduction = process.env.NODE_ENV === "production";

const app = express();
app.set("trust proxy", 1);

// serve the built frontend first, so JS/CSS/images never pass through CORS
if (isProduction) {
    app.use(express.static(distPath));
}

// middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// CORS: allow local dev plus any origin(s) set in FRONTEND_URL
// (comma-separated, no trailing slashes). On a single Render service the
// frontend is same-origin, so FRONTEND_URL is not needed.
const allowedOrigins = [
    "http://localhost:5173",
    ...(process.env.FRONTEND_URL
        ? process.env.FRONTEND_URL.split(",").map((o) => o.trim())
        : []),
];

app.use(
    cors({
        origin: (origin, callback) => {
            // never throw: a non-allowed origin simply gets no CORS headers
            callback(null, !origin || allowedOrigins.includes(origin));
        },
        credentials: true,
    })
);

const PORT = process.env.PORT || 3000;

// health check (useful for Render)
app.get("/health", (req, res) => res.status(200).json({ status: "ok" }));

// api's
app.use("/api/v1/user", userRoute);
app.use("/api/v1/company", companyRoute);
app.use("/api/v1/job", jobRoute);
app.use("/api/v1/application", applicationRoute);

// send index.html for any other route (React Router)
if (isProduction) {
    app.get("*", (req, res, next) => {
        if (req.path.startsWith("/api/")) return next();
        res.sendFile(path.join(distPath, "index.html"));
    });
}

// error handler
app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({
        message: err.message || "Internal server error",
        success: false,
    });
});

const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Server running at port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};

startServer();
