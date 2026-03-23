import GoogleProvider from "next-auth/providers/google";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { Account } from "@/models/account.model";
import { Package } from "@/models/package.model";

/**
 * NextAuth configuration.
 *
 * Strategy : JWT (no DB session table)
 * Provider : Google only
 * Flow     : On first sign-in → upsert User doc + Account doc in MongoDB,
 *            then store MongoDB user _id in the JWT so every API route can
 *            verify the caller without a DB round-trip.
 */
export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          // Always show account chooser so users can switch accounts
          prompt: "select_account",
        },
      },
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  secret: process.env.NEXTAUTH_SECRET,

  callbacks: {
    /**
     * Runs after a successful OAuth sign-in, BEFORE the JWT is created.
     * Upserts the User and Account documents and attaches the MongoDB _id
     * to the NextAuth `user` object so the `jwt` callback can embed it.
     */
    async signIn({ user, account }) {
      try {
        await connectDB();

        // 1. Upsert user
        let dbUser = await User.findOne({
          email: user.email.trim().toLowerCase(),
        });

        if (!dbUser) {
          const trialPackage = await Package.findOne({ slug: "trial" }).select("_id").lean();
          const packageId = trialPackage?._id ?? null;
          dbUser = await User.create({
            name: user.name || "User",
            email: user.email.trim().toLowerCase(),
            image: user.image ?? null,
            emailVerified: new Date(),
            role: "user",
            isActive: true,
            packageId,
          });
        } else if (!dbUser.emailVerified) {
          // Back-fill emailVerified for existing users signing in via Google
          await User.updateOne(
            { _id: dbUser._id },
            { $set: { emailVerified: new Date(), image: user.image ?? dbUser.image } }
          );
        }

        // 2. Upsert account
        const accountExists = await Account.exists({
          provider: account.provider,
          providerAccountId: account.providerAccountId,
        });

        if (!accountExists) {
          await Account.create({
            userId: dbUser._id,
            provider: account.provider,
            providerAccountId: account.providerAccountId,
          });
        }

        // 3. Attach MongoDB _id and role so jwt() callback can embed them in the token
        user.id = dbUser._id.toString();
        user.image = user.image ?? dbUser.image;
        user.role = dbUser.role || "user";

        return true;
      } catch (err) {
        console.error("[NextAuth] signIn callback error:", err);
        return false;
      }
    },

    /**
     * Called every time a JWT is created or refreshed.
     * `user` is only present on the very first call (right after signIn).
     */
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;          // MongoDB _id
        token.name = user.name;
        token.email = user.email;
        token.picture = user.image;
        token.role = user.role || "user";
      }
      return token;
    },

    /**
     * Shapes the session object exposed to the client via `useSession()`.
     */
    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.id;
        session.user.name = token.name;
        session.user.email = token.email;
        session.user.image = token.picture;
        session.user.role = token.role || "user";
      }
      return session;
    },
  },

  pages: {
    signIn: "/login",
    error: "/login",
  },

  debug: process.env.NODE_ENV === "development",
};
