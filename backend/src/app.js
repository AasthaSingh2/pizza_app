const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const pizzaRoutes = require("./routes/pizzaRoutes");
const orderRoutes = require("./routes/orderRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const app = express();

// CORS (reflect request origin; required for credentials)
app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = ["http://localhost:3000", "http://localhost:5173"];

      // Allow non-browser tools
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
  })
);

// Basic JSON parsing
app.use(express.json());

// Request logging (helps debug 500/login issues)
app.use((req, res, next) => {
  const requestId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  req.requestId = requestId;

  const start = Date.now();
  console.log(`[API ${requestId}] -> ${req.method} ${req.originalUrl}`);

  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(
      `[API ${requestId}] <- ${res.statusCode} ${req.method} ${req.originalUrl} (${duration}ms)`
    );
  });

  next();
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/pizzas", pizzaRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/payment", paymentRoutes);

app.get("/", (req, res) => {
  res.send("Pizza API Running");
});

// 404 + global error handler
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
app.use(notFound);
app.use(errorHandler);

module.exports = app;
