// Seeds the database with:
//  1. An active Config document (version 3) describing Northline Roofing's
//     current questions, options, and pricing modifiers.
//  2. A bootstrap AdminUser (Dale) using ADMIN_USERNAME / ADMIN_PASSWORD
//     from the environment, so the Owner Panel is usable immediately.
//
// Run with: npm run seed  (from /server)

import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "./db.js";
import { Config } from "../models/Config.js";
import { AdminUser } from "../models/AdminUser.js";
import mongoose from "mongoose";

const seedConfig = {
  config_version: 3,
  is_active: true,
  business: {
    name: "Northline Roofing & Exteriors",
    region: "Upper Midwest, USA",
    currency: "USD",
  },
  questions: [
    {
      key: "roof_area",
      label: "Approximate roof area",
      type: "number",
      unit: "sq ft",
      required: true,
      order: 1,
      min: 500,
      max: 12000,
      active: true,
    },
    {
      key: "material",
      label: "Roofing material",
      type: "select",
      required: true,
      order: 2,
      active: true,
      options: [
        {
          value: "asphalt_3tab",
          label: "3-Tab Asphalt Shingle",
          rate_per_sqft: 3.1,
        },
        {
          value: "architectural",
          label: "Architectural Shingle",
          rate_per_sqft: 4.25,
        },
        {
          value: "metal_standing_seam",
          label: "Metal (Standing Seam)",
          rate_per_sqft: 9.75,
        },
        {
          value: "tpo_membrane",
          label: "TPO Membrane (Flat/Low-Slope)",
          rate_per_sqft: 6.5,
        },
      ],
    },
    {
      key: "pitch",
      label: "Roof pitch",
      type: "select",
      required: true,
      order: 3,
      active: true,
      options: [
        { value: "low", label: "Low (flat to 3/12)", multiplier: 1.0 },
        { value: "medium", label: "Medium (4/12 to 7/12)", multiplier: 1.12 },
        { value: "steep", label: "Steep (8/12 or greater)", multiplier: 1.35 },
      ],
    },
    {
      key: "layers",
      label: "Existing roof layers to tear off",
      type: "select",
      required: true,
      order: 4,
      active: true,
      options: [
        {
          value: "none",
          label: "New construction / no tear-off",
          tear_off_per_sqft: 0,
        },
        {
          value: "one_layer",
          label: "1 existing layer",
          tear_off_per_sqft: 0.85,
        },
        {
          value: "two_layers",
          label: "2 existing layers",
          tear_off_per_sqft: 1.5,
        },
      ],
    },
    {
      key: "stories",
      label: "Number of stories",
      type: "select",
      required: true,
      order: 5,
      active: true,
      options: [
        { value: "one", label: "1 story", multiplier: 1.0 },
        { value: "two", label: "2 stories", multiplier: 1.08 },
        { value: "three_plus", label: "3+ stories", multiplier: 1.18 },
      ],
    },
    {
      key: "gutters",
      label: "Include gutter replacement?",
      type: "select",
      required: false,
      order: 6,
      // Inactive by default - Dale mentioned this line item isn't ready to
      // publish yet, but the question stays in config so it can be toggled
      // on from the Owner Panel without a deploy.
      active: false,
      options: [
        { value: "yes", label: "Yes, include gutters", multiplier: 1.0 },
        { value: "no", label: "No", multiplier: 1.0 },
      ],
    },
  ],
  modifiers: {
    waste_factor: 0.1,
    permit_flat_fee: 350,
    range_spread_pct: 12,
  },
};

async function run() {
  await connectDB();

  // Deactivate any existing active configs, then insert the seed as the
  // new active version (idempotent-ish: safe to re-run during development).
  await Config.updateMany({ is_active: true }, { $set: { is_active: false } });
  const created = await Config.create(seedConfig);
  console.log(
    `[seed] created Config v${created.config_version} (${created._id})`,
  );

  const adminUsername = process.env.ADMIN_USERNAME || "admin";
  const adminPassword = process.env.ADMIN_PASSWORD || "roofing2026!";

  const existing = await AdminUser.findOne({ username: adminUsername });
  if (existing) {
    console.log(
      `[seed] admin user "${adminUsername}" already exists, skipping`,
    );
  } else {
    const password_hash = await bcrypt.hash(adminPassword, 10);
    await AdminUser.create({
      username: adminUsername,
      password_hash,
      display_name: "Dale",
    });
    console.log(`[seed] created admin user "${adminUsername}"`);
  }

  await mongoose.disconnect();
  console.log("[seed] done");
}

run().catch((err) => {
  console.error("[seed] failed:", err);
  process.exit(1);
});
