import mongoose from "mongoose";

const { Schema } = mongoose;

const LeadSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },

    // Raw answers keyed by question key, e.g. { roof_area: 2200, material: 'architectural', ... }
    answers: { type: Schema.Types.Mixed, required: true },

    estimate_low: { type: Number, required: true },
    estimate_high: { type: Number, required: true },

    // Which config version priced this lead, so historical leads stay
    // explainable even after the owner changes rates later.
    config_version: { type: Number, required: true },
  },
  { timestamps: true },
);

LeadSchema.index({ createdAt: -1 });

export const Lead = mongoose.model("Lead", LeadSchema);
