import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaEnvelope, FaLock, FaVideo } from "react-icons/fa";
import toast, { Toaster } from "react-hot-toast";
import apiClient from "../../utils/apiClient";
import { useUser } from "../../context/UserContext";

const AuthPage = ({ mode }) => {
  const { saveUser } = useUser();
  const navigate = useNavigate();
  const isSignup = mode === "signup";

  const [formData, setFormData] = useState({
    fullname: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    gender: "male",
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSignup && formData.password !== formData.confirmPassword) {
      toast.error("Passwords don't match!");
      return;
    }

    setIsLoading(true);
    try {
      const endpoint = isSignup ? "/auth/signup" : "/auth/login";
      const res = await apiClient.post(endpoint, formData);
      toast.success(res.data.message || "Success!");

      if (isSignup) {
        navigate("/login");
      } else {
        saveUser(res.data);
        navigate("/");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 px-4">
      <Toaster position="top-center" />

      <div className="w-full max-w-md">
        {/* Brand header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-600 rounded-2xl mb-4 shadow-xl shadow-purple-500/30">
            <FaVideo className="text-white text-2xl" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Connectify</h1>
          <p className="text-slate-400 mt-1 text-sm">Real-time video communication</p>
        </div>

        {/* Form card */}
        <div className="bg-slate-800/70 backdrop-blur-md border border-slate-700/60 rounded-2xl p-8 shadow-2xl">
          <h2 className="text-lg font-semibold text-white mb-6 text-center">
            {isSignup ? "Create your account" : "Welcome back"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Signup-only fields */}
            {isSignup && (
              <>
                <InputField
                  icon={<FaUser />}
                  name="fullname"
                  placeholder="Full Name"
                  onChange={handleChange}
                />
                <InputField
                  icon={<FaUser />}
                  name="username"
                  placeholder="Username (e.g. alex99)"
                  onChange={handleChange}
                />
              </>
            )}

            <InputField
              icon={<FaEnvelope />}
              name="email"
              type="email"
              placeholder="Email address"
              onChange={handleChange}
            />
            <InputField
              icon={<FaLock />}
              name="password"
              type="password"
              placeholder="Password"
              onChange={handleChange}
            />

            {isSignup && (
              <>
                <InputField
                  icon={<FaLock />}
                  name="confirmPassword"
                  type="password"
                  placeholder="Confirm Password"
                  onChange={handleChange}
                />

                {/* Gender radio */}
                <div className="flex gap-6 px-1 text-slate-300 text-sm">
                  {["male", "female"].map((g) => (
                    <label key={g} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="gender"
                        value={g}
                        checked={formData.gender === g}
                        onChange={handleChange}
                        className="accent-purple-500 w-4 h-4"
                      />
                      <span className="capitalize">{g}</span>
                    </label>
                  ))}
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 mt-2 bg-purple-600 hover:bg-purple-500 active:bg-purple-700 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-purple-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading
                ? "Please wait..."
                : isSignup
                ? "Create Account"
                : "Sign In"}
            </button>
          </form>

          <p className="text-center text-slate-400 text-sm mt-5">
            {isSignup ? (
              <>
                Already have an account?{" "}
                <Link to="/login" className="text-purple-400 hover:text-purple-300 font-medium">
                  Sign in
                </Link>
              </>
            ) : (
              <>
                Don't have an account?{" "}
                <Link to="/signup" className="text-purple-400 hover:text-purple-300 font-medium">
                  Sign up free
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

// Reusable input row with an icon on the left
const InputField = ({ icon, name, type = "text", placeholder, onChange }) => (
  <div className="flex items-center gap-3 bg-slate-700/50 border border-slate-600/60 rounded-xl px-4 py-3 focus-within:border-purple-500 focus-within:bg-slate-700 transition-all duration-200">
    <span className="text-slate-400 flex-shrink-0 text-sm">{icon}</span>
    <input
      type={type}
      name={name}
      placeholder={placeholder}
      onChange={onChange}
      required
      className="w-full bg-transparent text-white placeholder-slate-500 focus:outline-none text-sm"
    />
  </div>
);

export default AuthPage;
