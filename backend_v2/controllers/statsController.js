const express = require("express");
const mongoose = require("mongoose");
const Invoice = require("../models/invoiceModel");
const PurchaseOrder = require("../models/poModel");
const User = require("../models/userModel");
const Vendor = require("../models/vendorModel");
const Product = require("../models/productModel");
const catchAsync = require("../utils/catchAsync");

exports.getStats = catchAsync(async (req, res, next) => {
  // Parallel aggregation for performance
  const [
    totalUsers,
    totalPOS,
    totalInvoices,
    totalVendors,
    totalProducts,
    revenueData,
    invoicesByStatus
  ] = await Promise.all([
    User.countDocuments(),
    PurchaseOrder.countDocuments(),
    Invoice.countDocuments(),
    Vendor.countDocuments(),
    Product.countDocuments(),
    // Calculate total revenue from PAID invoices
    Invoice.aggregate([
      { $match: { status: "paid" } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } }
    ]),
    // Breakdown for pie chart
    Invoice.aggregate([
      { $group: { _id: "$status", value: { $sum: 1 } } }
    ])
  ]);

  const totalRevenue = revenueData[0]?.total || 0;

  res.status(200).json({
    status: "success",
    data: {
      stats: {
        totalRevenue,
        totalUsers,
        totalPOs: totalPOS,
        pendingInvoices: await Invoice.countDocuments({ status: "pending" }),
        totalVendors,
        totalProducts
      },
      invoiceStatus: invoicesByStatus.map(item => {
        const id = item._id || 'unknown';
        return {
          name: id.charAt(0).toUpperCase() + id.slice(1),
          value: item.value,
          color: id === 'paid' ? '#22c55e' : id === 'pending' ? '#f59e0b' : '#ef4444'
        };
      })
    }
  });
});
