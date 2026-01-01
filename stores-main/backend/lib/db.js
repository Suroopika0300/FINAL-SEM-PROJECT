import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let mongod;

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

export const connectDb = async () => {
   let mongoUri = process.env.MONGO_URI;

   if (!mongoUri) {
      console.warn("MONGO_URI not set — starting in-memory MongoDB for development");
      mongod = await MongoMemoryServer.create();
      mongoUri = mongod.getUri();
   }

   try {
      const masked = (() => {
         try {
            return mongoUri.replace(/(mongodb\+srv:\/\/)(.*):(.*)@/, (m, p, u) => `${p}${u}:<REDACTED>@`);
         } catch {
            return mongoUri;
         }
      })();
      console.log(`Attempting to connect to MongoDB: ${masked}`);
   } catch {}

   const isLocal = /localhost|127\.0\.0\.1/.test(mongoUri);

   const mongooseOptions = {
      // sensible timeouts to fail fast and allow retries
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
   };

   // Only enable TLS options for non-local URIs (Atlas/SRV)
   if (!isLocal) {
      mongooseOptions.tls = true;
      mongooseOptions.tlsAllowInvalidCertificates = true;
   }

   const maxAttempts = 5;
   let attempt = 0;
   while (attempt < maxAttempts) {
      try {
         attempt += 1;
         const conn = await mongoose.connect(mongoUri, mongooseOptions);
         console.log(`✅ MongoDB connected: ${conn.connection.host}`);
         return conn;
      } catch (err) {
         const msg = err && err.message ? err.message : String(err);
         console.warn(`MongoDB connect attempt ${attempt} failed: ${msg}`);
         if (attempt >= maxAttempts) {
            console.error("❌ error connecting to MongoDB after retries:", msg);
            throw err;
         }
         const backoff = 1000 * attempt; // linear backoff (1s,2s,3s...)
         console.log(`Retrying in ${backoff}ms...`);
         await sleep(backoff);
      }
   }
};

process.on("SIGINT", async () => {
   try {
      if (mongod) await mongod.stop();
   } catch {}
   process.exit(0);
});
