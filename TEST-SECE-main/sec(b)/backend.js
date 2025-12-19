//---------------------------------------section B----------------------------------------------
//Question 1: Create a New Schema & CRUD APIs---------------------------------
const express = require('express');
const mongoose = require('mongoose');

const server = express();
server.use(express.json()); 
const ProductTypeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    details: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

const ProductType = mongoose.model('ProductType', ProductTypeSchema);
server.post('/product-types', async (req, res) => {
  try {
    const createdType = await ProductType.create(req.body);
    res.status(201).json({
      success: true,
      message: "Product type created successfully",
      data: createdType
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
});
server.get('/product-types', async (req, res) => {
  try {
    const typeList = await ProductType.find();
    res.status(200).json({
      success: true,
      data: typeList
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});
server.get('/product-types/:typeId', async (req, res) => {
  try {
    const productType = await ProductType.findById(req.params.typeId);

    if (!productType) {
      return res.status(404).json({
        success: false,
        message: "Product type not found"
      });
    }

    res.status(200).json({
      success: true,
      data: productType
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Invalid product type ID"
    });
  }
});
server.put('/product-types/:typeId', async (req, res) => {
  try {
    const updatedType = await ProductType.findByIdAndUpdate(
      req.params.typeId,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedType) {
      return res.status(404).json({
        success: false,
        message: "Product type not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Product type updated successfully",
      data: updatedType
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
});
server.delete('/product-types/:typeId', async (req, res) => {
  try {
    const deletedType = await ProductType.findByIdAndDelete(req.params.typeId);

    if (!deletedType) {
      return res.status(404).json({
        success: false,
        message: "Product type not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Product type deleted successfully"
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Invalid product type ID"
    });
  }
});
//--------------------------------------------------------------------------------------------------------------
//Question 2:Authentication Enhancement
//Part A-1 POST /forgot-password
const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");
const userModel = require("./models/user.model");

router.post("/forgot-password", async (req, res) => {
    
    try {
        const email = req.body.email;
        const user = await userModel.findOne({ email: email });

        if (!user) {
            return res.json({ message: "No user found with this email" });
        }
        const otp=Math.floor(100000 + Math.random() * 900000);
        user.otp = otp;
        await user.save();

        let transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: "yourgmail@gmail.com",
                pass: "your-app-password"
            }
        });

        let mailOptions = {
            from: "yourgmail@gmail.com",
            to: email,
            subject: "Password Reset OTP",
            text: "Your OTP is: " + otp
        };

        await transporter.sendMail(mailOptions);

        res.json({ message: "OTP sent to your email" });

    } catch (err) {
        res.json({ message: "Error in sending OTP" });
    }
});

module.exports = router;
//-----------------//
//Part A-2 POST /reset-password
const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const userModel = require("./models/user.model");

router.post("/reset-password", async (req, res) => {
    try {
        const email = req.body.email;
        const otp = req.body.otp;
        const newPassword = req.body.newPassword;

        const user = await userModel.findOne({ email: email });
        if (!user) return res.json({ message: "User not found" });

        if (user.otp !== otp) return res.json({ message: "Invalid OTP" });

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        user.password = hashedPassword;
        user.otp = "";
        await user.save();

        res.json({ message: "Password reset successfully" });

    } catch (err) {
        res.json({ message: "Error resetting password" });
    }
});

module.exports = router;

//----------------

//Question 2
//Part B JWT Middleware
const jwt = require("jsonwebtoken");

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) return res.status(401).json({ message: "Token missing" });

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.status(401).json({ message: "Invalid token" });

        req.user = user;
        next();
    });
};

module.exports = authenticateToken;

//Question 3- Advanced API Features-----------------------
//Part A pagination
const express = require("express");
const router = express.Router();
const productModel = require("./models/product.model");

router.get("/products", async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        const skip = (page - 1) * limit;

        const totalProducts = await productModel.countDocuments();
        const totalPages = Math.ceil(totalProducts / limit);

        const products = await productModel.find().skip(skip).limit(limit);

        res.json({
            products: products,
            currentPage: page,
            totalPages: totalPages,
            totalProducts: totalProducts
        });

    } catch (err) {
        res.status(500).json({ message: "Error fetching products" });
    }
});

module.exports = router;

//Part-B Search & Filter
const express = require("express");
const router = express.Router();
const productModel = require("./models/product.model");

router.get("/products/search", async (req, res) => {
    try {
        const query = req.query.query || "";
        const minPrice = parseFloat(req.query.minPrice) || 0;
        const maxPrice = parseFloat(req.query.maxPrice) || Number.MAX_VALUE;

        const products = await productModel.find({
            title: { $regex: query, $options: "i" },
            price: { $gte: minPrice, $lte: maxPrice }
        });

        res.json({ products: products });

    } catch (err) {
        res.status(500).json({ message: "Error searching products" });
    }
});

module.exports = router;

//Question-4  Error Handling & Validation
//part A  Input Validation Middleware
const validateSignup = (req, res, next) => {
    const { username, email, password } = req.body;

    const usernameRegex = /^[a-zA-Z0-9]{3,}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordRegex = /^(?=.*\d).{8,}$/;

    if (!username || !usernameRegex.test(username)) {
        return res.status(400).json({ message: "Username must be at least 3 characters and alphanumeric" });
    }

    if (!email || !emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
    }

    if (!password || !passwordRegex.test(password)) {
        return res.status(400).json({ message: "Password must be at least 8 characters and contain a number" });
    }

    next();
};

module.exports = validateSignup;


//part B Global Error Handler
const errorHandler = (err, req, res, next) => {
    const statusCode = err.status || 500;
    const timestamp = new Date().toISOString();

    console.error(`[${timestamp}] Error:`, err.message);

    const response = {
        status: "error",
        message: process.env.NODE_ENV === "production" 
                 ? "Something went wrong" 
                 : err.message,
        timestamp: timestamp
    };

    res.status(statusCode).json(response);
};

module.exports = errorHandler;

