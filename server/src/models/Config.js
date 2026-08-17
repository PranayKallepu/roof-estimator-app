import mongoose from "mongoose";

const { Schema } = mongoose;

// A single selectable option for a "select" type question.
// Different option fields are meaningful depending on which question they
// belong to (rate_per_sqft for material, multiplier for pitch/stories,
// tear_off_per_sqft for layers) - the calculator picks the right one by key.
const OptionSchema = new Schema(
  {
    value: { type: String, required: true },
    label: { type: String, required: true },
    rate_per_sqft: { type: Number },
    multiplier: { type: Number },
    tear_off_per_sqft: { type: Number },
  },
  { _id: false },
);

const QuestionSchema = new Schema(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    type: { type: String, enum: ["number", "select"], required: true },
    unit: { type: String, default: "" },
    required: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    min: { type: Number },
    max: { type: Number },
    active: { type: Boolean, default: true },
    options: { type: [OptionSchema], default: undefined },
  },
  { _id: false },
);

const ConfigSchema = new Schema(
  {
    config_version: { type: Number, required: true, default: 1 },
    is_active: { type: Boolean, default: true },
    business: {
      name: { type: String, default: "" },
      region: { type: String, default: "" },
      currency: { type: String, default: "USD" },
    },
    questions: { type: [QuestionSchema], default: [] },
    modifiers: {
      waste_factor: { type: Number, default: 0.1 },
      permit_flat_fee: { type: Number, default: 350 },
      // stored as a percentage number (12 = 12%), converted to a decimal in the calculator
      range_spread_pct: { type: Number, default: 12 },
    },
  },
  { timestamps: true },
);

// Only one config document should ever be flagged active at a time.
ConfigSchema.index({ is_active: 1 });

export const Config = mongoose.model("Config", ConfigSchema);
