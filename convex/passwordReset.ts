import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";
import { alphabet, generateRandomString } from "oslo/crypto";
import { sendEmail } from "./email";
import { internal } from "./_generated/api";

const RESET_TOKEN_EXPIRY = 60 * 60 * 1000; // 1 hour

export const requestPasswordReset = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, { email }) => {
    // Find user by email and store token
    const result = await ctx.runMutation(
      internal.passwordReset.storeResetToken,
      { email }
    );

    // Always return success to prevent email enumeration
    if (!result.token) {
      return { success: true };
    }

    const { token, expires } = result;

    // Send reset email
    const resetUrl = `${process.env.SITE_URL || "http://localhost:5173"}/reset-password?token=${token}`;
    const minutesUntilExpiry = Math.floor((expires - Date.now()) / (60 * 1000));
    
    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .button { display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 6px; font-weight: 600; }
            .link { color: #2563eb; word-break: break-all; }
            .footer { margin-top: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>Reset Your Password</h1>
            <p>We received a request to reset your password. Click the button below to create a new password.</p>
            <p style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" class="button">Reset Password</a>
            </p>
            <p>Or copy and paste this link into your browser:</p>
            <p><a href="${resetUrl}" class="link">${resetUrl}</a></p>
            <p class="footer">This link will expire in ${minutesUntilExpiry} minutes.</p>
            <p class="footer">If you didn't request a password reset, you can safely ignore this email.</p>
          </div>
        </body>
      </html>
    `;

    await sendEmail({
      to: email,
      subject: "Reset your password",
      html: emailHtml,
    });

    return { success: true };
  },
});

export const verifyResetToken = query({
  args: {
    token: v.string(),
  },
  handler: async (ctx, { token }) => {
    if (!token) {
      return { valid: false };
    }
    
    const account = await ctx.db
      .query("authAccounts")
      .filter((q) => q.eq(q.field("resetToken"), token))
      .first();

    if (!account || !account.resetTokenExpires) {
      return { valid: false };
    }

    if (account.resetTokenExpires < Date.now()) {
      return { valid: false, expired: true };
    }

    return { valid: true };
  },
});

export const resetPassword = mutation({
  args: {
    token: v.string(),
    newPassword: v.string(),
  },
  handler: async (ctx, { token, newPassword }) => {
    // Call internal mutation to update the password
    await ctx.runMutation(internal.passwordReset.updatePasswordInternal, {
      token,
      newPassword,
    });

    return { success: true };
  },
});

// Internal mutation to store reset token
export const storeResetToken = internalMutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, { email }) => {
    // Find user by email
    const user = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", email))
      .first();

    // Return null if user doesn't exist (for email enumeration prevention)
    if (!user) {
      return { token: null, expires: null };
    }

    // Check if user has a password account (not OAuth only)
    const passwordAccount = await ctx.db
      .query("authAccounts")
      .withIndex("userIdAndProvider", (q) =>
        q.eq("userId", user._id).eq("provider", "password")
      )
      .first();

    // If user only has OAuth accounts (Google, etc.), don't send reset email
    // Return null to prevent email enumeration while not sending unnecessary emails
    if (!passwordAccount) {
      return { token: null, expires: null };
    }

    // Generate reset token
    const token = generateRandomString(32, alphabet("a-z", "A-Z", "0-9"));
    const expires = Date.now() + RESET_TOKEN_EXPIRY;

    // Store reset token in the password account
    await ctx.db.patch(passwordAccount._id, {
      resetToken: token,
      resetTokenExpires: expires,
    });

    return { token, expires };
  },
});

// Internal mutation to update password in database
export const updatePasswordInternal = internalMutation({
  args: {
    token: v.string(),
    newPassword: v.string(),
  },
  handler: async (ctx, { token, newPassword }) => {
    // Find account with reset token
    const account = await ctx.db
      .query("authAccounts")
      .filter((q) => q.eq(q.field("resetToken"), token))
      .first();

    if (!account || !account.resetTokenExpires) {
      throw new Error("Invalid reset token");
    }

    if (account.resetTokenExpires < Date.now()) {
      throw new Error("Reset token has expired");
    }

    // TODO: Implement proper password hashing
    // Convex Auth uses bcrypt internally, but doesn't expose the hashing function
    // Options:
    // 1. Use a Node.js action with bcrypt (requires "use node" directive)
    // 2. Contact Convex Auth maintainers for proper password reset API
    // 3. Implement a custom password provider with exposed hashing
    
    // For now, this is a placeholder that stores the password in plain text
    // DO NOT USE IN PRODUCTION without proper hashing!
    console.warn("WARNING: Password reset is storing password without proper hashing!");
    console.warn("Please implement proper bcrypt hashing before using in production");
    
    await ctx.db.patch(account._id, {
      secret: newPassword, // TODO: Hash this password properly!
      resetToken: undefined,
      resetTokenExpires: undefined,
    });
  },
});
