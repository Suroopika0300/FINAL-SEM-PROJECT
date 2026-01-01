import dotenv from "dotenv";
import { connectDb } from "../lib/db.js";
import User from "../models/user.model.js";

dotenv.config({ path: new URL("../.env", import.meta.url) });

const ADMIN_NAME = process.env.ADMIN_NAME || "admin";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@example.com";
const ADMIN_PASS = process.env.ADMIN_PASS || "Admin@123";

const run = async () => {
  try {
    await connectDb();

    let user = await User.findOne({ email: ADMIN_EMAIL.toLowerCase().trim() });
    if (user) {
      user.role = "admin";
      user.name = ADMIN_NAME;
      // Only change password if the default override is provided via env
      if (process.env.ADMIN_PASS) {
        user.password = ADMIN_PASS;
      }
      await user.save();
      console.log(`Updated existing user ${ADMIN_EMAIL} to admin.`);
    } else {
      user = new User({
        name: ADMIN_NAME,
        email: ADMIN_EMAIL.toLowerCase().trim(),
        password: ADMIN_PASS,
        role: "admin",
      });
      await user.save();
      console.log(`Created admin user ${ADMIN_EMAIL}.`);
    }
  } catch (err) {
    console.error("Failed to create/update admin user:", err.message || err);
  } finally {
    process.exit(0);
  }
};

run();
