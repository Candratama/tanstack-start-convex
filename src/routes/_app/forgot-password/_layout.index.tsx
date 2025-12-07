import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useConvexMutation } from "@convex-dev/react-query";
import { api } from "@cvx/_generated/api";
import { z } from "zod";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Input } from "@/ui/input";
import { Button } from "@/ui/button";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";

export const Route = createFileRoute("/_app/forgot-password/_layout/")({
  component: ForgotPassword,
});

function ForgotPassword() {
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { mutateAsync: requestReset, isPending } = useMutation({
    mutationFn: useConvexMutation(api.passwordReset.requestPasswordReset),
  });

  const form = useForm({
    defaultValues: {
      email: "",
    },
    onSubmit: async ({ value }) => {
      setError(null);
      try {
        await requestReset({ email: value.email });
        setIsSuccess(true);
      } catch (err) {
        setError("Failed to send reset email. Please try again.");
      }
    },
  });

  if (isSuccess) {
    return (
      <div className="mx-auto flex h-full w-full max-w-96 flex-col items-center justify-center gap-6">
        <div className="flex flex-col items-center gap-4">
          <CheckCircle2 className="h-16 w-16 text-green-500" />
          <h3 className="text-center text-2xl font-medium text-primary">
            Check Your Email
          </h3>
          <p className="text-center text-base font-normal text-primary/60">
            If an account exists with that email, we've sent password reset
            instructions.
          </p>
          <p className="text-center text-sm text-primary/60">
            Didn't receive an email? Check your spam folder or{" "}
            <button
              onClick={() => setIsSuccess(false)}
              className="font-medium text-primary hover:underline"
            >
              try again
            </button>
            .
          </p>
        </div>
        <Link to="/login">
          <Button variant="outline" className="w-full">
            Back to Login
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-full w-full max-w-96 flex-col items-center justify-center gap-6">
      <div className="mb-2 flex flex-col gap-2">
        <h3 className="text-center text-2xl font-medium text-primary">
          Forgot Password?
        </h3>
        <p className="text-center text-base font-normal text-primary/60">
          Enter your email and we'll send you instructions to reset your
          password.
        </p>
        <p className="text-center text-sm text-primary/50">
          Note: If you signed up with Google, you don't have a password to
          reset. Just sign in with Google instead.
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
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <form.Field
            name="email"
            validators={{
              onChange: ({ value }) => {
                const emailSchema = z
                  .string()
                  .email("Email address is not valid.");
                const result = emailSchema.safeParse(value);
                if (!result.success) {
                  return result.error.errors[0]?.message || "Invalid email";
                }
                return undefined;
              },
            }}
            children={(field) => (
              <Input
                type="email"
                placeholder="your@email.com"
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
            selector={(state) => state.fieldMeta.email?.errors}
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
          {isPending ? (
            <Loader2 className="animate-spin" />
          ) : (
            "Send Reset Instructions"
          )}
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
