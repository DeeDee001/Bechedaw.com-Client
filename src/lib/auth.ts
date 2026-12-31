import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

function createAuthInstance(
  db: ReturnType<MongoClient["db"]>,
  client: MongoClient,
  baseURL: string
) {
  const googleId = process.env.GOOGLE_CLIENT_ID?.trim();
  const googleSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

  return betterAuth({
    database: mongodbAdapter(db, {
      client,
    }),
    secret: process.env.BETTER_AUTH_SECRET?.trim() || undefined,
    baseURL,
    trustedOrigins: Array.from(
      new Set(
        [
          baseURL,
          (process.env.NEXT_PUBLIC_APP_URL || "").trim().replace(/\/+$/, ""),
          "http://localhost:3000",
        ].filter(Boolean)
      )
    ),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
      maxPasswordLength: 128,
    },
    ...(googleId && googleSecret
      ? {
          socialProviders: {
            google: {
              clientId: googleId,
              clientSecret: googleSecret,
            },
          },
        }
      : {}),
    user: {
      modelName: "users",
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "user",
          input: true,
        },
        sellerStatus: {
          type: "string",
          required: false,
          input: false,
        },
        profileImage: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
        phone: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
        address: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
        businessName: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
        businessDescription: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
        isBanned: {
          type: "boolean",
          required: false,
          defaultValue: false,
          input: false,
        },
        wishlist: {
          type: "string[]",
          required: false,
          defaultValue: [],
          input: false,
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const rawRole = (user as Record<string, unknown>).role;
            const safeRole = rawRole === "seller" ? "seller" : "user";
            const profileImg =
              ((user as Record<string, unknown>).profileImage as string) ||
              user.image ||
              "";
            return {
              data: {
                ...user,
                email: user.email.toLowerCase(),
                image: profileImg,
                profileImage: profileImg,
                role: safeRole,
                ...(safeRole === "seller" ? { sellerStatus: "pending" } : {}),
                isBanned: false,
                wishlist: [],
              },
            };
          },
        },
      },
    },
    plugins: [
      jwt({
        jwt: {
          issuer: baseURL,
          expirationTime: "2h",
          definePayload: ({ user }) => ({
            sub: user.id,
            email: user.email,
            name: user.name,
            role: (user as Record<string, unknown>).role || "user",
            sellerStatus:
              (user as Record<string, unknown>).sellerStatus || null,
          }),
        },
      }),
    ],
  });
}

let cachedAuth: ReturnType<typeof createAuthInstance> | null = null;
let cachedClient: MongoClient | null = null;

export function getAuth() {
  if (cachedAuth) return cachedAuth;

  const mongoUri = process.env.MONGODB_URI?.trim();
  if (!mongoUri) {
    throw new Error(
      "MONGODB_URI is not configured in .env. Please add your MongoDB connection string."
    );
  }

  const dbName = process.env.MONGODB_DB_NAME?.trim() || "bechedaw";
  const normalizeUrl = (url?: string) => (url || "").trim().replace(/\/+$/, "");

  const appUrl = normalizeUrl(process.env.NEXT_PUBLIC_APP_URL);
  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${normalizeUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL)}`
    : process.env.VERCEL_URL
    ? `https://${normalizeUrl(process.env.VERCEL_URL)}`
    : "";

  const baseURL =
    normalizeUrl(process.env.BETTER_AUTH_URL) ||
    appUrl ||
    vercelUrl ||
    "http://localhost:3000";

  if (!cachedClient) {
    cachedClient = new MongoClient(mongoUri);
  }
  const db = cachedClient.db(dbName);

  cachedAuth = createAuthInstance(db, cachedClient, baseURL);
  return cachedAuth;
}
