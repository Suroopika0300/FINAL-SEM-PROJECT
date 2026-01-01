import Razorpay from "razorpay";
import dotenv from "dotenv";

dotenv.config();

let razorpay = null;
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
	try {
		razorpay = new Razorpay({
			key_id: process.env.RAZORPAY_KEY_ID,
			key_secret: process.env.RAZORPAY_KEY_SECRET,
		});
	} catch (e) {
		console.warn("Razorpay initialization failed:", e && e.message ? e.message : e);
		razorpay = null;
	}
} else {
	console.warn("Razorpay environment variables are missing - checkout endpoints will be disabled in development");
}

export default razorpay;