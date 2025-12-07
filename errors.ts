export const ERRORS = {
  // Authentication.
  AUTH_EMAIL_NOT_SENT: "Unable to send email.",
  AUTH_USER_NOT_CREATED: "Unable to create user.",
  AUTH_SOMETHING_WENT_WRONG:
    "Something went wrong while trying to authenticate.",
  // Onboarding.
  ONBOARDING_USERNAME_ALREADY_EXISTS: "Username already exists.",
  ONBOARDING_SOMETHING_WENT_WRONG:
    "Something went wrong while trying to onboard.",
  // Mayar.
  MAYAR_SOMETHING_WENT_WRONG:
    "Something went wrong while trying to handle Mayar API.",
  MAYAR_PAYMENT_NOT_FOUND: "Payment not found.",
  MAYAR_PAYMENT_VERIFICATION_FAILED: "Payment verification failed.",
  // Misc.
  UNKNOWN: "Unknown error.",
  ENVS_NOT_INITIALIZED: "Environment variables not initialized.",
  SOMETHING_WENT_WRONG: "Something went wrong.",
} as const;
