const mongoose = require("mongoose");

const purchaseOrderSchema = new mongoose.Schema(
  {
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
    },

    vendorId: String, // For mock vendors

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
        },
        price: {
          type: Number,
          required: true,
        },
      },
    ],

    billingAddress: {
      type: String,
      required: true,
    },

    shippingAddress: {
      type: String,
      required: true,
    },

    totalAmount: {
      type: Number,
      default: 0,
    },

    notes: String,

    rejectionReason: String,

    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    approvedAt: Date,

    poNumber: {
      type: String,
      unique: true,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true },
);

// Pre-save hook to generate PO number
purchaseOrderSchema.pre("save", async function (next) {
  if (!this.poNumber) {
    const count = await mongoose.model("PurchaseOrder").countDocuments();
    this.poNumber = `PO-${(count + 1).toString().padStart(6, "0")}`;
  }

  // Calculate total amount if not provided
  if (this.items && this.items.length > 0) {
    this.totalAmount = this.items.reduce((acc, item) => {
      return acc + (item.price * item.quantity);
    }, 0);
  }
  
  next();
});

const PurchaseOrder = mongoose.model("PurchaseOrder", purchaseOrderSchema);

module.exports = PurchaseOrder;
