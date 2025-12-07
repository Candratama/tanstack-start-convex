import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useConvexMutation } from "@convex-dev/react-query";
import { convexQuery } from "@convex-dev/react-query";
import { api } from "@cvx/_generated/api";
import { z } from "zod";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Input } from "@/ui/input";
import { Button } from "@/ui/button";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";

export const Route = createFileRoute("/_app/reset-password/_layout/")({
  component: ResetPassword,
  validateSearch: z.object({
    token: z.string().optional(),
  }),
});

function ResetPassword() {
  const { token } = Route.useSearch();
  const navigate = useNavigate();
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: tokenValidation, isLoading: isValidating } = useQuery(
    convexQuery(api.passwordReset.verifyResetToken, { token: token || "" }),
  );

  const { mutateAsync: resetPassword, isPending } = useMutation({
    mutationFn: useConvexMutation(api.passwordReset.resetPassword),
  });

  const form = useForm({
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
    onSubmit: async ({ value }) => {
      if (!token) {
        setError("Invalid reset token");
        return;
      }

      if (value.password !== value.confirmPassword) {
        setError("Passwords do not match");
        return;
      }

      setError(null);
      try {
        await resetPassword({ token, newPassword: value.password });
        setIsSuccess(true);
        setTimeout(() => {
          navigate({ to: "/login" });
        }, 3000);
      } catch (err) {
        setError("Failed to reset password. Please try again.");
      }
    },
  });

  if (!token) {
    return (
      <div className="mx-auto flex h-full w-full max-w-96 flex-col items-center justify-center gap-6">
        <XCircle className="h-16 w-16 text-destructive" />
        <h3 className="text-center text-2xl font-medium text-primary">
          Invalid Reset Link
        </h3>
        <p className="text-center text-base font-normal text-primary/60">
          This password reset link is invalid or missing.
        </p>
        <Link to="/forgot-password">
          <Button>Request New Reset Link</Button>
        </Link>
      </div>
    );
  }

  if (isValidating) {
    return (
      <div className="mx-auto flex h-full w-full max-w-96 flex-col items-center justify-center gap-6">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <p className="text-center text-base font-normal text-primary/60">
          Verifying reset link...
        </p>
      </div>
    );
  }

  if (!tokenValidation?.valid) {
    return (
      <div className="mx-auto flex h-full w-full max-w-96 flex-col items-center justify-center gap-6">
        <XCircle className="h-16 w-16 text-destructive" />
        <h3 className="text-center text-2xl font-medium text-primary">
          {tokenValidation?.expired ? "Link Expired" : "Invalid Reset Link"}
        </h3>
        <p className="text-center text-base font-normal text-primary/60">
          {tokenValidation?.expired
            ? "This password reset link has expired. Please request a new one."
            : "This password reset link is invalid or has already been used."}
        </p>
        <Link to="/forgot-password">
          <Button>Request New Reset Link</Button>
        </Link>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="mx-auto flex h-full w-full max-w-96 flex-col items-center justify-center gap-6">
        <CheckCircle2 className="h-16 w-16 text-green-500" />
        <h3 className="text-center text-2xl font-medium text-primary">
          Password Reset Successful
        </h3>
        <p className="text-center text-base font-normal text-primary/60">
          Your password has been reset successfully. Redirecting to login...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-full w-full max-w-96 flex-col items-center justify-center gap-6">
      <div className="mb-2 flex flex-col gap-2">
        <h3 className="text-center text-2xl font-medium text-primary">
          Reset Your Password
        </h3>
        <p className="text-center text-base font-normal text-primary/60">
          Enter your new password below.
        </p>
      </div>

      <form
        className="flex w-full flex-col items-start gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <div className="flex w-full flex-col gap-1.5">
          <label htmlFor="password" className="text-sm font-medium">
            New Password
          </label>
          <form.Field
            name="password"
            validators={{
              onChange: ({ value }) => {
                if (value.length < 8) {
                  return "Password must be at least 8 characters";
                }
                return undefined;
              },
            }}
            children={(field) => (
              <Input
                type="password"
                placeholder="••••••••"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className={`bg-transparent ${
                  field.state.meta?.errors.length > 0 &&
                  "border-destructive focus-visible:ring-destructive"
                }`}
              />
            )}
          />
          <form.Subscribe
            selector={(state) => state.fieldMeta.password?.errors}
            children={(errors) =>
              (errors?.length ?? 0) > 0 && (
                <span className="text-sm text-destructive">
                  {errors?.join(" ")}
                </span>
              )
            }
          />
        </div>

        <div className="flex w-full flex-col gap-1.5">
          <label htmlFor="confirmPassword" className="text-sm font-medium">
            Confirm Password
          </label>
          <form.Field
            name="confirmPassword"
            validators={{
              onChangeListenTo: ["password"],
              onChange: ({ value, fieldApi }) => {
                const password = fieldApi.form.getFieldValue("password");
                if (value !== password) {
                  return "Passwords do not match";
                }
                return undefined;
              },
            }}
            children={(field) => (
              <Input
                type="password"
                placeholder="••••••••"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                className={`bg-transparent ${
                  field.state.meta?.errors.length > 0 &&
                  "border-destructive focus-visible:ring-destructive"
                }`}
              />
            )}
          />
          <form.Subscribe
            selector={(state) => state.fieldMeta.confirmPassword?.errors}
            children={(errors) =>
              (errors?.length ?? 0) > 0 && (
                <span className="text-sm text-destructive">
                  {errors?.join(" ")}
                </span>
              )
            }
          />
        </div>

        {error && (
          <div className="w-full rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? <Loader2 className="animate-spin" /> : "Reset Password"}
        </Button>
      </form>

      <p className="text-center text-sm font-normal text-primary/60">
        Remember your password?{" "}
        <Link to="/login" className="font-medium text-primary hover:underline">
          Back to Login
        </Link>
      </p>
    </div>
  );
}
