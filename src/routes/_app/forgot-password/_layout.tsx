import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Logo } from "@/ui/logo";

export const Route = createFileRoute("/_app/forgot-password/_layout")({
  component: ForgotPasswordLayout,
});

function ForgotPasswordLayout() {
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-8 p-4">
      <Logo />
      <Outlet />
    </div>
  );
}
