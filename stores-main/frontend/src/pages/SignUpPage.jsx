import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useUserStore } from "../stores/useUserStore";
import toast from "react-hot-toast";

const StrengthCheck = ({ passed, label }) => (
  <div className="flex items-center text-sm text-gray-600">
    <div className={`w-4 h-4 rounded-full mr-2 ${passed ? 'bg-green-400' : 'bg-gray-300'}`} />
    <div className={passed ? 'text-green-700' : ''}>{label}</div>
  </div>
);

const SignUpPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    agree: true,
  });

  const { signup, loading } = useUserStore();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const checks = useMemo(() => {
    const pw = formData.password || "";
    return {
      length: pw.length >= 8,
      uppercase: /[A-Z]/.test(pw),
      number: /[0-9]/.test(pw),
      special: /[^A-Za-z0-9]/.test(pw),
    };
  }, [formData.password]);

  const strengthScore = Object.values(checks).reduce((s, v) => s + (v ? 1 : 0), 0);

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    // remove duplicate toasts: `signup` already shows errors via toast
    const name = (formData.name || "").trim();
    const email = (formData.email || "").trim();
    const password = formData.password || "";
    const confirmPassword = formData.confirmPassword || "";

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (!formData.agree) {
      toast.error("Please agree to Terms and Privacy Policy");
      return;
    }
    const ok = await signup({ name, email, password, confirmPassword });
    if (ok) {
      toast.success("Account created successfully");
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-6xl mx-4 bg-transparent rounded-lg shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-2">
        {/* Left gradient panel */}
        <div className="p-12 text-white bg-gradient-to-br from-purple-600 via-pink-600 to-indigo-600 hidden lg:flex flex-col justify-center">
          <h2 className="text-4xl font-extrabold mb-4">Welcome to
            <span className="text-cyan-200 ml-2">ElectroMart</span>
          </h2>
          <p className="mb-8 text-gray-100/90 max-w-sm">Join thousands of satisfied customers who trust us for premium electronic products and exceptional service.</p>

          <div className="space-y-4">
            <div className="flex items-start">
              <div className="w-10 h-10 rounded-lg bg-white/10 mr-3 flex items-center justify-center">🔒</div>
              <div>
                <div className="font-semibold">Secure & Safe</div>
                <div className="text-sm text-white/80">Bank-level security for your data</div>
              </div>
            </div>

            <div className="flex items-start">
              <div className="w-10 h-10 rounded-lg bg-white/10 mr-3 flex items-center justify-center">✅</div>
              <div>
                <div className="font-semibold">Quality Guaranteed</div>
                <div className="text-sm text-white/80">1-year warranty on all products</div>
              </div>
            </div>

            <div className="flex items-start">
              <div className="w-10 h-10 rounded-lg bg-white/10 mr-3 flex items-center justify-center">⭐</div>
              <div>
                <div className="font-semibold">Exclusive Benefits</div>
                <div className="text-sm text-white/80">Special offers for members only</div>
              </div>
            </div>
          </div>

          <blockquote className="mt-8 p-4 bg-white/10 rounded text-sm text-white/80 max-w-xs">"The best electronic store. Quality products and amazing customer service!"</blockquote>
        </div>

        {/* Right - form card */}
        <div className="p-8 bg-white">
          <div className="max-w-md mx-auto">
            <h3 className="text-2xl font-semibold mb-2">Create your account</h3>
            <p className="text-sm text-gray-500 mb-6">Create an account to start shopping and track your orders.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <label className="block text-sm text-gray-600 mb-1">Full Name</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">👤</span>
                  <input
                    type="text"
                    placeholder="Rajkumar"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pl-10 p-3 border rounded-lg bg-gray-50"
                  />
                </div>
              </div>

              <div className="relative">
                <label className="block text-sm text-gray-600 mb-1">Email Address</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">✉️</span>
                  <input
                    type="email"
                    placeholder="rajkumar@gmail.com"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-10 p-3 border rounded-lg bg-blue-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Password</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔒</span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-10 pr-10 p-3 border rounded-lg bg-gray-50"
                  />
                  <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>

                <div className="mt-3 p-3 bg-gray-50 rounded-lg border">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm font-semibold text-green-700">{strengthScore >= 3 ? 'Strong' : strengthScore === 2 ? 'Medium' : 'Weak'}</div>
                    <div className="w-2/3 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div style={{ width: `${(strengthScore / 4) * 100}%` }} className={`h-2 rounded-full ${strengthScore >= 3 ? 'bg-green-400' : strengthScore === 2 ? 'bg-yellow-400' : 'bg-red-400'}`}></div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <StrengthCheck passed={checks.length} label={"8+ characters"} />
                    <StrengthCheck passed={checks.uppercase} label={"Uppercase letter"} />
                    <StrengthCheck passed={checks.number} label={"Number"} />
                    <StrengthCheck passed={checks.special} label={"Special character"} />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Confirm Password</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔒</span>
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    placeholder="Confirm password"
                    required
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className={`w-full pl-10 pr-10 p-3 rounded-lg bg-gray-50 ${formData.confirmPassword.length > 0 && formData.password === formData.confirmPassword ? 'border-2 border-green-400' : 'border'}`}
                  />
                  <button type="button" onClick={() => setShowConfirm((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                    {showConfirm ? '🙈' : '👁️'}
                  </button>
                </div>
                {formData.confirmPassword.length > 0 && (
                  <div className={`mt-2 text-sm ${formData.password === formData.confirmPassword ? 'text-green-600' : 'text-red-600'}`}>
                    {formData.password === formData.confirmPassword ? 'Passwords match' : 'Passwords do not match'}
                  </div>
                )}
                
              </div>

              <div className="mt-2">
                <label className="flex items-center gap-3 p-3 bg-blue-50 rounded-md">
                  <input id="agree" type="checkbox" checked={formData.agree} onChange={(e) => setFormData({ ...formData, agree: e.target.checked })} className="w-4 h-4" />
                  <span className="text-sm text-gray-700">I agree to the <Link to="#" className="text-blue-600">Terms of Service</Link> and <Link to="#" className="text-blue-600">Privacy Policy</Link></span>
                </label>
              </div>

              <button type="submit" disabled={loading} className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl flex items-center justify-between px-4 shadow-md">
                <div className="flex items-center gap-3">
                  <span className="bg-white/20 p-2 rounded-full">👤</span>
                  <span>Create Account</span>
                </div>
                <span className="text-xl">→</span>
              </button>

              <p className="text-center text-sm text-gray-500">Already have an account? <Link to="/login" className="text-blue-600">Sign in here</Link></p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;