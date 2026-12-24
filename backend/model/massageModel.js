const mongoose = require("mongoose");

const massageSchema = new mongoose.Schema(
  {
    from: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "fromModel",
      required: true,
    },
    fromModel: {
      type: String,
      enum: ["Manger", "Representative", "Market"],
      default: "Manger",
    },
    to: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "toModel",
      required: true,
    },
    toModel: {
      type: String,
      enum: ["Manger", "Representative", "Market"],
    },
    content: {
      type: String,
      required: true,
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

massageSchema.index({ to: 1, read: 1 });
massageSchema.index({ from: 1, fromModel: 1 });

const Massage = mongoose.model("Massage", massageSchema);

module.exports = Massage;
