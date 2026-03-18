const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./models/userModel");
const Vendor = require("./models/vendorModel");
const Product = require("./models/productModel");
const PO = require("./models/poModel");
const Invoice = require("./models/invoiceModel");

dotenv.config({ path: "./.env" });

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_DB_URL);
    console.log("DB connected for seeding in backend_v2");

    await User.deleteMany();
    await Vendor.deleteMany();
    await Product.deleteMany();
    await PO.deleteMany();
    await Invoice.deleteMany();
    
    // 1. Create Users
    const admin = await User.create({
      name: "Admin User",
      email: "admin@example.com",
      password: "password123",
      passwordConfirm: "password123",
      role: "admin",
    });

    const user = await User.create({
      name: "Test User",
      email: "user@example.com",
      password: "password123",
      passwordConfirm: "password123",
      role: "user",
    });

    // 2. Create Vendors (createdBy required? let's check vendor repo or just skip if nullable)
    const vendors = await Vendor.create([
      { 
        name: "Tech Suppliers Inc.", 
        companyName: "Tech Suppliers Corp",
        email: "contact@techsuppliers.com", 
        phone: "+923001234567", 
        address: "123 Innovation Drive",
        createdBy: admin._id
      },
      { 
        name: "Global Logistics", 
        companyName: "Global Logistics Ltd",
        email: "support@globallogistics.com", 
        phone: "+923117654321", 
        address: "456 Warehouse Blvd",
        createdBy: admin._id
      },
    ]);

    // 3. Create Products
    const products = await Product.create([
      { 
        name: "Server Rack", 
        description: "42U Server Rack", 
        price: 850, 
        stock: 10, 
        unit: "pcs",
        createdBy: admin._id 
      },
      { 
        name: "Networking Cable", 
        description: "Cat6 Ethernet 50ft", 
        price: 25, 
        stock: 200, 
        unit: "mtr",
        createdBy: admin._id 
      },
    ]);

    console.log("Seeding passed for backend_v2");
    process.exit();
  } catch (error) {
    console.log("Seeding failed in backend_v2", error);
    process.exit(1);
  }
};

seedDB();
