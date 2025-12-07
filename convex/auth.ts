import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import Google from "@auth/core/providers/google";
import { AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET } from "./env";

export const { auth, signIn, signOut, store } = convexAuth({
  providers: [
    Password,
    Google({
      clientId: AUTH_GOOGLE_ID,
      clientSecret: AUTH_GOOGLE_SECRET,
    }),
  ],
});
