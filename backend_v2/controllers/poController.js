const PurchaseOrder = require("../models/poModel");
const Vendor = require("../models/vendorModel");
const Product = require("../models/productModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const { applyAPIFeatures } = require("../utils/applyApiFeatures");

// GET all POs (Admin can see all, user sees their own)
exports.getAllPurchaseOrders = catchAsync(async (req, res) => {
  let filter = {};
  if (req.user.role === "user") {
    filter = { createdBy: req.user._id };
  }

  const query = PurchaseOrder.find(filter)
    .populate("vendor", "name email")
    .populate("items.product", "name sku")
    .populate("createdBy", "name email");

  const POs = await applyAPIFeatures(query, req.query);

  const totalCount = await PurchaseOrder.countDocuments(filter);

  res.status(200).json({
    status: "success",
    totalCount,
    results: POs.length,
    data: {
      POs,
    },
  });
});

// GET single PO
exports.getSinglePO = catchAsync(async (req, res, next) => {
  const po = await PurchaseOrder.findById(req.params.id)
    .populate("vendor", "name email phone")
    .populate("items.product", "name sku price")
    .populate("createdBy", "name email");

  if (!po) return next(AppError("PO Not Found with the ID you provided", 404));

  // Users can only view their own POs
  if (req.user.role === "user" && !po.createdBy.equals(req.user._id)) {
    return next(AppError("You do not have permission to view this PO", 403));
  }

  res.status(200).json({
    status: "success",
    data: { po },
  });
});

// CREATE PO (User)
// CREATE PO (User)
exports.createPO = catchAsync(async (req, res, next) => {
  const { vendor, items, billingAddress, shippingAddress } = req.body;

  if (!vendor || !items || !items.length || !billingAddress || !shippingAddress) {
    return next(AppError("Vendor, items, billingAddress, and shippingAddress are required", 400));
  }

  // 1. Check Vendor
  const vendorExists = await Vendor.findById(vendor);
  if (!vendorExists) {
    return next(AppError("Vendor not found with the provided ID", 404));
  }

  // 2. Create the PO
  const po = await PurchaseOrder.create({
    vendor,
    items,
    billingAddress,
    shippingAddress,
    createdBy: req.user._id,
  });

  // 3. Populate
  // Use try/catch here so if population fails, the PO still returns
  let populatedPO;
  try {
    populatedPO = await po.populate([
      { path: "vendor", select: "name email phone" },
      { path: "items.product", select: "name sku price" },
      { path: "createdBy", select: "name email" }
    ]);
  } catch (err) {
    populatedPO = po; // Fallback to unpopulated if IDs are mock
  }

  res.status(201).json({
    status: "success",
    data: { po: populatedPO },
  });
});

// UPDATE PO status (Admin only)
exports.updatePoStatus = catchAsync(async (req, res, next) => {
  const { status } = req.body;
  if (!["approved", "rejected"].includes(status)) {
    return next(AppError("Status must be 'approved' or 'rejected'", 400));
  }
  const po = await PurchaseOrder.findById(req.params.id);
  if (!po) return next(AppError("PO Not Found with the ID", 404));

  po.status = status;
  await po.save();

  const populatedPO = await po.populate("vendor", "name email phone")
    .populate("items.product", "name sku price")
    .populate("createdBy", "name email");

  res.status(200).json({
    status: "success",
    data: { po: populatedPO },
  });
});

// DELETE PO (Admin only)
exports.deletePo = catchAsync(async (req, res, next) => {
  const po = await PurchaseOrder.findByIdAndDelete(req.params.id);
  if (!po) return next(AppError("PO Not Found with the ID", 404));

  res.status(200).json({
    status: "success",
    message: "PO deleted successfully",
  });
});