import cors from "cors";
import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import authRoute from "./routes/auth.route.js";
import productRoutes from "./routes/product.route.js";
import cartRoutes from "./routes/cart.route.js";
import couponRoutes from "./routes/coupon.route.js";
import paymentRoutes from "./routes/payment.route.js";
import orderRoutes from "./routes/order.routes.js";
import analyticsRoutes from "./routes/analytics.route.js";
import { connectDb } from "./lib/db.js";
import cookieParser from "cookie-parser";
import fileUpload from "express-fileupload";
import contactRoutes from "./routes/contact.route.js";
import addressRoutes from "./routes/address.route.js";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, ".env") });
// Ensure JWT secrets exist in development to avoid runtime exceptions
if (!process.env.ACCESS_TOKEN_SECRET || !process.env.REFRESH_TOKEN_SECRET) {
	if (process.env.NODE_ENV !== "production") {
		console.warn("JWT secrets not set — using development defaults");
		process.env.ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || "dev_access_secret";
		process.env.REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || "dev_refresh_secret";
	} else {
		console.error("JWT secrets are not set in production. Exiting.");
		process.exit(1);
	}
}
console.log("PORT =", process.env.PORT);
console.log("MONGO_URI exists =", !!process.env.MONGO_URI);
const app = express();
const allowedOrigins = [
	process.env.FRONTEND_URL || "http://localhost:5176",
	"http://localhost:5173",
	"http://localhost:5174",
	"http://localhost:5175",
	"http://localhost:5176",
	"http://localhost:5177",
	"http://localhost:5178",
	"http://localhost:5179",
];

// In development allow any localhost origin (including 127.0.0.1)
// In production keep a strict allow-list
if (process.env.NODE_ENV === "production") {
	app.use(cors({
		origin: function (origin, callback) {
			if (!origin) return callback(null, true);
			if (allowedOrigins.indexOf(origin) !== -1) {
				return callback(null, true);
			} else {
				return callback(new Error("CORS policy: Origin not allowed"));
			}
		},
		credentials: true,
	}));

// Ensure OPTIONS preflight requests are handled and required CORS headers are present
app.use((req, res, next) => {
	const origin = req.headers.origin;
	if (origin) {
		res.header('Access-Control-Allow-Origin', origin);
		res.header('Access-Control-Allow-Credentials', 'true');
		res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
		res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
	}
	if (req.method === 'OPTIONS') return res.sendStatus(200);
	next();
});
} else {
	app.use(cors({
		origin: function (origin, callback) {
			// allow requests with no origin (e.g. curl) and any localhost origin for dev
			if (!origin) return callback(null, true);
			if (origin.startsWith("http://localhost") || origin.startsWith("http://127.0.0.1") || origin.startsWith("http://[::1]") ) {
				return callback(null, true);
			}
			// fallback to allow-listed origins too
			if (allowedOrigins.indexOf(origin) !== -1) {
				return callback(null, true);
			}
			return callback(null, true);
		},
		credentials: true,
	}));
}
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(
	fileUpload({
		limits: { fileSize: 50 * 1024 * 1024 },
		useTempFiles: true,
	})
);
app.use(cookieParser());

// simple request logger to help debug frontend requests (method + path)
app.use((req, res, next) => {
	if (req.path.startsWith('/api')) {
		console.log(`[API] ${req.method} ${req.path}`);
	}
	next();
});
app.use("/api/auth", authRoute);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/addresses", addressRoutes);
app.get("/api/health", (req, res) => {
	res.json({ status: "ok", time: new Date().toISOString() });
});
if (process.env.NODE_ENV === "production") {
	app.use(express.static(path.join(__dirname, "../frontend/dist")));

	app.use((req, res) => {
		res.sendFile(
			path.resolve(__dirname, "../frontend/dist/index.html")
		);
	});
}
const PORT = process.env.PORT || 5000;

const startServer = async () => {
	try {
		// Attempt to connect to the database, but do not exit the process
		// if the connection fails. This makes local frontend testing easier
		// when MongoDB or credentials are not available.
		await connectDb().catch((err) => {
			console.error("Warning: Failed to connect to MongoDB, continuing without DB:", err.message || err);
		});

		app.listen(PORT, () => {
			console.log(`Server running on http://localhost:${PORT}`);
		});
	} catch (err) {
		console.error("Failed to start server:", err.message || err);
		process.exit(1);
	}
};

startServer();

