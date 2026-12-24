import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { Resend } from "resend";
import { emailOTP } from "better-auth/plugins";
import { Comment } from "../schemas/schemas";
import { connectDB } from "./mongooseConnection";
import mongoose from "mongoose";
import VerifyEmailOtp from "@/app/components/verify-email-otp";

const OTP_EXPIRES_IN_SECONDS = 60 * 2;

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {throw new Error("MONGODB_URI must be configured before starting Better Auth.");}

const globalForMongo = globalThis as unknown as { authMongoClient?: MongoClient };
const client = (globalForMongo.authMongoClient ??= new MongoClient(mongoUri));
const db = client.db();

// --- Auto-delete unverified users after 1 hour ---
const UNVERIFIED_USER_TTL_SECONDS = 60 * 60;

const globalForIndex = globalThis as unknown as { authIndexesReady?: Promise<void> };

globalForIndex.authIndexesReady ??= db
  .collection("user")
  .createIndex(
    { createdAt: 1 },
    {
      name: "unverified_user_ttl",
      expireAfterSeconds: UNVERIFIED_USER_TTL_SECONDS,
      partialFilterExpression: { emailVerified: false },
    }
  )
  .then(() => undefined)
  .catch((err) => {
    // Don't crash auth if the index can't be created, just report it
    console.error("Failed to create unverified-user TTL index:", err.message);
  });

export const auth = betterAuth({
  basePath: "/api/auth",
  database: mongodbAdapter(db, { client, transaction: false }),

  user: {
    deleteUser: {
      enabled: true,
      beforeDelete: async (user) => {
        if (mongoose.connection.readyState !== 1) await connectDB();
        await Comment.deleteMany({ ownerId: user.id }); // use your actual owner field
      },
    },
  },
  
  emailAndPassword: {
  enabled: true,
  requireEmailVerification: true, // blocks unverified email/password sign-ins
  },

   emailVerification: {
    sendOnSignUp: true, // send verification email when a user signs up
    autoSignInAfterVerification: true, // signs the user in once verified
    expiresIn: OTP_EXPIRES_IN_SECONDS,
  },

  plugins: [
    emailOTP({
      overrideDefaultEmailVerification: true, // send a code instead of a link
      sendVerificationOnSignUp: true, // send the code automatically on sign-up
      otpLength: 4,
      expiresIn: OTP_EXPIRES_IN_SECONDS,
      allowedAttempts: 4, // wrong guesses allowed before the code is invalidated

      async sendVerificationOTP({ email, otp, type }) {
      
        const resendApiKey = process.env.RESEND_API_KEY;
        
        if (!resendApiKey) {
          throw new Error("RESEND_API_KEY must be configured to send verification emails.");
        }

        // This ai code need to be careful
      const subjects: Record<typeof type, string> = {
      "email-verification": `${otp} is your Aqua-Convert verification code`,
      "forget-password": `${otp} is your Aqua-Convert password reset code`,
      "sign-in": `${otp} is your Aqua-Convert sign-in code`,
      "change-email": `${otp} is your Aqua-Convert email change code`,
      };

        const resend = new Resend(resendApiKey);

        const { error } = await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || "Aqua-Convert <onboarding@resend.dev>",
          to: email,
          // subject: `${otp} is your Aqua-Convert verification code`, 
          subject: subjects[type],
          react: VerifyEmailOtp({
            otp,
            expiresInSeconds: OTP_EXPIRES_IN_SECONDS,
          }),
        });

        if (error) {
          throw new Error(`Could not send verification email: ${error.message}`);
        }
      },
      
    }),
  
  ],
    socialProviders: {
        google: { 
        clientId: process.env.GOOGLE_CLIENT_ID as string, 
        clientSecret: process.env.GOOGLE_CLIENT_SECRET as string, 
        mapProfileToUser: () => ({ emailVerified: true }),
        }, 

        facebook: { 
        clientId: process.env.FACEBOOK_CLIENT_ID as string, 
        clientSecret: process.env.FACEBOOK_CLIENT_SECRET as string, 
        mapProfileToUser: () => ({ emailVerified: true }),
        },
    },
});
