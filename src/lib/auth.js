import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { Account } from "@/models/account.model";
import { Package } from "@/models/package.model";
import { getTrialDays } from "@/lib/sysconfig";
import { checkRateLimit, getRateLimitIp, getSessionUser } from "@/lib/api-helpers";

const LOGIN_WINDOW_MS = 15 * 60 * 1000;

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: { prompt: "select_account" },
      },
    }),

    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = String(credentials.email).trim().toLowerCase().slice(0, 254);
        const ip = getRateLimitIp(req?.headers);
        if (
          !checkRateLimit(`login:${ip}`, 50, LOGIN_WINDOW_MS) ||
          !checkRateLimit(`login:${ip}:${email}`, 10, LOGIN_WINDOW_MS)
        ) {
          throw new Error("TooManyAttempts");
        }

        await connectDB();

        const user = await User.findOne({ email }).select("+password");

        if (!user || !user.password) return null;

        const valid = await bcrypt.compare(credentials.password, user.password);
        if (!valid) return null;

        if (!user.isActive) throw new Error("AccountDisabled");

        if (!user.emailVerified) throw new Error("EmailNotVerified");

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image ?? null,
          role: user.role || "user",
          trialEndsAt: user.trialEndsAt ?? null,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },

  secret: process.env.NEXTAUTH_SECRET,

  callbacks: {
    async signIn({ user, account, profile }) {
      // Credentials flow: authorize() already validated everything
      if (account?.type === "credentials") return true;

      // Accounts are matched by email, so the provider must vouch for it.
      if (!user?.email || profile?.email_verified === false) return false;

      // OAuth flow
      try {
        await connectDB();

        let dbUser = await User.findOne({
          email: user.email.trim().toLowerCase(),
        });

        if (!dbUser) {
          // First-time Google sign-in: auto-create account with trial
          const trialPackage = await Package.findOne({ slug: "trial" }).select("_id").lean();
          const trialDays = await getTrialDays();
          dbUser = await User.create({
            name: user.name || user.email.split("@")[0],
            email: user.email.trim().toLowerCase(),
            image: user.image ?? null,
            emailVerified: new Date(),
            role: "user",
            isActive: true,
            packageId: trialPackage?._id ?? null,
            trialEndsAt: new Date(Date.now() + trialDays * 24 * 60 * 60 * 1000),
          });
        }

        if (!dbUser.isActive) return "/login?error=AccountDisabled";

        if (!dbUser.emailVerified) {
          // Whoever set this password never proved they own the email, so it must
          // not survive the real owner signing in with Google.
          await User.updateOne(
            { _id: dbUser._id },
            { $set: { emailVerified: new Date(), image: user.image ?? dbUser.image, password: null } }
          );
        }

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

        user.id = dbUser._id.toString();
        user.image = user.image ?? dbUser.image;
        user.role = dbUser.role || "user";
        user.trialEndsAt = dbUser.trialEndsAt ?? null;

        return true;
      } catch (err) {
        console.error("[NextAuth] signIn callback error:", err);
        return false;
      }
    },

    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.picture = user.image;
        token.role = user.role || "user";
        token.trialEndsAt = user.trialEndsAt ?? null;
        token.authAt = Date.now();
        return token;
      }
      let live = true;
      try {
        live = Boolean(await getSessionUser(token));
      } catch (err) {
        // Database trouble must not sign everyone out.
        console.error("[NextAuth] session check failed:", err?.message);
      }
      // NextAuth treats a throw here as "no session" and clears the cookie.
      if (!live) throw new Error("Session is no longer valid");
      return token;
    },

    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.id;
        session.user.name = token.name;
        session.user.email = token.email;
        session.user.image = token.picture;
        session.user.role = token.role || "user";
        session.user.trialEndsAt = token.trialEndsAt ?? null;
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
