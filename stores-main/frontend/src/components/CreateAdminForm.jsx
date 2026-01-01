import React, { useState } from "react";
import { motion } from "framer-motion";
import { Users, Mail, Key, UserPlus } from "lucide-react";
import api from "../lib/axios";
import toast from "react-hot-toast";

const CreateAdminForm = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error("Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/signup", {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      toast.success("Account created. User can log in now.");
      setForm({ name: "", email: "", password: "" });
      // Note: the created user will be a regular user. To make them admin,
      // run the backend `createAdmin` script or promote the user in the database.
    } catch (err) {
      console.error(err);
      const msg = err?.response?.data?.message || err.message || "Failed to create account";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 bg-white border border-gray-200 rounded-2xl shadow-sm dark:bg-gray-900 dark:border-gray-800"
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 rounded-xl bg-gradient-to-br from-rose-100 to-pink-200 dark:from-rose-900/20">
            <UserPlus className="w-6 h-6 text-rose-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Create Admin Account</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Create a new user account (signup). Promote to admin via backend.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Full name</label>
            <div className="relative mt-2">
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full px-4 py-3 border rounded-xl dark:bg-gray-800 dark:border-gray-700"
                placeholder="e.g., Alex Admin"
                required
              />
              <div className="absolute right-3 top-3 text-gray-400">
                <Users className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
            <div className="relative mt-2">
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                className="w-full px-4 py-3 border rounded-xl dark:bg-gray-800 dark:border-gray-700"
                placeholder="admin@example.com"
                required
              />
              <div className="absolute right-3 top-3 text-gray-400">
                <Mail className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
            <div className="relative mt-2">
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                className="w-full px-4 py-3 border rounded-xl dark:bg-gray-800 dark:border-gray-700"
                placeholder="At least 6 characters"
                required
                minLength={6}
              />
              <div className="absolute right-3 top-3 text-gray-400">
                <Key className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 font-semibold text-white rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 disabled:opacity-60"
            >
              {loading ? "Creating..." : "Create Account"}
            </button>

            <div className="text-sm text-gray-500 dark:text-gray-400">After creation, run backend promotion for admin role.</div>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateAdminForm;
