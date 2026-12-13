import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { Resend } from "resend";
import VerifyEmail from "@/app/components/verify-email";

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {throw new Error("MONGODB_URI must be configured before starting Better Auth.");}

const globalForMongo = globalThis as unknown as { authMongoClient?: MongoClient };
const client = (globalForMongo.authMongoClient ??= new MongoClient(mongoUri));
const db = client.db();

export const auth = betterAuth({
  basePath: "/api/auth",
  database: mongodbAdapter(db, { client, transaction: false }),
  emailAndPassword: {
  enabled: true,
  requireEmailVerification: true, // blocks unverified email/password sign-ins
  },

   emailVerification: {
    sendOnSignUp: true, // send verification email when a user signs up
    autoSignInAfterVerification: true, // signs the user in once verified
    expiresIn: 60 * 10,

    // This sends the verification emails
    sendVerificationEmail: async ({ user, url }) => {
      const resendApiKey = process.env.RESEND_API_KEY;
      if (!resendApiKey) {throw new Error("RESEND_API_KEY must be configured to send verification emails.")}

      const resend = new Resend(resendApiKey);
      const verificationUrl = new URL(url);
      verificationUrl.searchParams.set("callbackURL", "/?verified=true");

      const { error } = await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || "Aqua-Convert <onboarding@resend.dev>",
        to: user.email,
        subject: "Verify your email address",
        react: VerifyEmail({ verificationUrl: verificationUrl.toString() }),
      });

      if (error) {throw new Error(`Could not send verification email: ${error.message}`)}
    },
  },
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
