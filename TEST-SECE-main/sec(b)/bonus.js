//SECTION D: Bonus Questions (10 Marks) - If Time Permits
//Bonus 1: Rate Limiting per User
const rateLimit = require("express-rate-limit");
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: "Too many requests from this user, please try again later."
});
const guestLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: "Too many requests, please try again later."
});
const limiterMiddleware = (req, res, next) => {
    if (req.headers.authorization) {
        authLimiter(req, res, next);
    } else {
        guestLimiter(req, res, next);
    }
};

app.use(limiterMiddleware);
//-------------------------------------------------------------
// Bonus 2: Product Image Upload 
const express = require("express");
const mongoose = require("mongoose");
const rateLimit = require("express-rate-limit");
const multer = require("multer");
const path = require("path");

const app = express();
app.use(express.json());
app.use("/uploads", express.static("uploads"));

const productSchema = new mongoose.Schema({
    title: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String, required: true }
});

const productModel = mongoose.model("products", productSchema);

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "uploads/"),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100, message: "Too many requests from this user" });
const guestLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: "Too many requests" });

const limiterMiddleware = (req, res, next) => {
    if (req.headers.authorization) authLimiter(req, res, next);
    else guestLimiter(req, res, next);
};

app.use(limiterMiddleware);

app.post("/products", upload.single("image"), async (req, res) => {
    try {
        const { title, price } = req.body;
        if (!title || !price || !req.file) return res.status(400).json({ message: "All fields required" });

        const product = new productModel({ title, price, image: req.file.path });
        await product.save();
        res.json({ message: "Product added successfully", product });
    } catch (err) {
        res.status(500).json({ message: "Error adding product" });
    }
});

app.get("/products", async (req, res) => {
    try {
        const products = await productModel.find();
        res.json({ products });
    } catch (err) {
        res.status(500).json({ message: "Error fetching products" });
    }
});

mongoose.connect("mongodb://127.0.0.1:27017/mydb", { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => app.listen(5000, () => console.log("Server running on port 5000")))
    .catch(err => console.error(err));


