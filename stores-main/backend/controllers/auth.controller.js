import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { redis } from "../lib/redis.js";
import sendEmail from "../lib/sendEmail.js";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";

dotenv.config();

/* ---------------- TOKEN HELPERS ---------------- */

const generateTokens = (userId) => {
	const accessToken = jwt.sign({ userId }, process.env.ACCESS_TOKEN_SECRET, {
		expiresIn: "15m",
	});
	const refreshToken = jwt.sign({ userId }, process.env.REFRESH_TOKEN_SECRET, {
		expiresIn: "7d",
	});
	return { accessToken, refreshToken };
};

const storeRefreshToken = async (userId, refreshToken) => {
	await redis.set(`refresh_token:${userId}`, refreshToken, "EX", 7 * 24 * 60 * 60);
};

const setCookies = (res, accessToken, refreshToken) => {
	res.cookie("accessToken", accessToken, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		maxAge: 15 * 60 * 1000,
	});
	res.cookie("refreshToken", refreshToken, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		maxAge: 7 * 24 * 60 * 60 * 1000,
	});
};

/* ---------------- SIGNUP ---------------- */

export const signup = async (req, res) => {
	try {
		const { email, password, name } = req.body;

		const userExists = await User.findOne({ email });
		if (userExists) {
			return res.status(400).json({ message: "User already exists" });
		}

		// Let the User model's pre-save hook handle hashing the password
		const user = await User.create({ name, email, password });

		const { accessToken, refreshToken } = generateTokens(user._id);
		await storeRefreshToken(user._id, refreshToken);
		setCookies(res, accessToken, refreshToken);

		res.status(201).json({
			_id: user._id,
			name: user.name,
			email: user.email,
			role: user.role,
			avatar: user.avatar ?? "avatar1.png",
			mobile: user.mobile ?? "",
			address: user.address ?? null,
		});
	} catch (error) {
		console.error("Error in signup controller", error);
		const payload = { message: error.message };
		if (process.env.NODE_ENV !== "production") payload.stack = error.stack;
		res.status(500).json(payload);
	}
};

/* ---------------- LOGIN ---------------- */

export const login = async (req, res) => {
	try {
		const { email, password } = req.body;
		const user = await User.findOne({ email }).select('+password');

		if (user && (await user.comparePassword(password))) {
			const { accessToken, refreshToken } = generateTokens(user._id);
			await storeRefreshToken(user._id, refreshToken);
			setCookies(res, accessToken, refreshToken);

			res.json({
				_id: user._id,
				name: user.name,
				email: user.email,
				role: user.role,
				avatar: user.avatar ?? "avatar1.png",
				mobile: user.mobile ?? "",
				address: user.address ?? null,
			});
		} else {
			res.status(400).json({ message: "Invalid email or password" });
		}
	} catch (error) {
		console.log("Error in login controller", error.message);
		res.status(500).json({ message: error.message });
	}
};

/* ---------------- LOGOUT ---------------- */

export const logout = async (req, res) => {
	try {
		const refreshToken = req.cookies.refreshToken;
		if (refreshToken) {
			const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
			await redis.del(`refresh_token:${decoded.userId}`);
		}

		res.clearCookie("accessToken");
		res.clearCookie("refreshToken");
		res.json({ message: "Logged out successfully" });
	} catch (error) {
		res.status(500).json({ message: "Server error" });
	}
};

/* ---------------- REFRESH TOKEN ---------------- */

export const refreshToken = async (req, res) => {
	try {
		const refreshToken = req.cookies.refreshToken;
		if (!refreshToken) return res.status(401).json({ message: "No refresh token" });

		const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
		const storedToken = await redis.get(`refresh_token:${decoded.userId}`);

		if (storedToken !== refreshToken) return res.status(401).json({ message: "Invalid refresh token" });

		const accessToken = jwt.sign({ userId: decoded.userId }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "15m" });

		res.cookie("accessToken", accessToken, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
			maxAge: 15 * 60 * 1000,
		});

		res.json({ message: "Token refreshed" });
	} catch (error) {
		res.status(500).json({ message: "Server error" });
	}
};

/* ---------------- UPDATE PROFILE ---------------- */
export const updateProfile = async (req, res) => {
	try {
		const user = await User.findById(req.user._id);
		if (!user) return res.status(404).json({ message: "User not found" });

		const { name, mobile, avatar } = req.body;
		if (name) user.name = name;
		if (mobile !== undefined) user.mobile = mobile;
		if (avatar) user.avatar = avatar;

		await user.save();

		res.json({
			_id: user._id,
			name: user.name,
			email: user.email,
			role: user.role,
			avatar: user.avatar ?? "avatar1.png",
			mobile: user.mobile ?? "",
			address: user.address ?? null,
		});
	} catch (error) {
		console.log("Error in updateProfile controller", error.message);
		res.status(500).json({ message: error.message });
	}
};

/* ---------------- GET PROFILE ---------------- */
export const getProfile = async (req, res) => {
	try {
		const user = req.user;
		if (!user) return res.status(404).json({ message: "User not found" });

		res.json({
			_id: user._id,
			name: user.name,
			email: user.email,
			role: user.role,
			avatar: user.avatar ?? "avatar1.png",
			mobile: user.mobile ?? "",
			address: user.address ?? null,
		});
	} catch (error) {
		console.error("Error in getProfile controller", error);
		res.status(500).json({ message: error.message });
	}
};

/* ---------------- UPDATE ADDRESS ---------------- */
export const updateAddress = async (req, res) => {
	try {
		const user = await User.findById(req.user._id);
		if (!user) return res.status(404).json({ message: "User not found" });

		const address = req.body;
		user.address = address;
		await user.save();

		res.json({
			_id: user._id,
			name: user.name,
			email: user.email,
			role: user.role,
			avatar: user.avatar ?? "avatar1.png",
			mobile: user.mobile ?? "",
			address: user.address ?? null,
		});
	} catch (error) {
		console.log("Error in updateAddress controller", error.message);
		res.status(500).json({ message: error.message });
	}
};

/* ---------------- CHANGE PASSWORD ---------------- */
export const changePassword = async (req, res) => {
	try {
		const { currentPassword, newPassword } = req.body;
		const user = await User.findById(req.user._id).select('+password');
		if (!user) return res.status(404).json({ message: 'User not found' });

		const match = await user.comparePassword(currentPassword);
		if (!match) return res.status(400).json({ message: 'Current password is incorrect' });

		if (newPassword.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });

		user.password = newPassword; // will be hashed by pre-save hook
		await user.save();

		res.json({ message: 'Password updated' });
	} catch (error) {
		console.log('Error in changePassword controller', error.message);
		res.status(500).json({ message: error.message });
	}
};
