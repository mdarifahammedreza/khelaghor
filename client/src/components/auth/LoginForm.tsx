"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { FieldError } from "@/components/common/FieldError";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ApiError } from "@/lib/api";
import { safeRedirect } from "@/lib/redirect";
import { loginSchema, type LoginValues } from "@/lib/validators/auth";
import { hardNavigate } from "@/lib/navigation";
import { useAuth } from "@/providers/AuthProvider";

export function LoginForm() {
  const searchParams = useSearchParams();
  const { login } = useAuth();

  // After login, go back to the page the user wanted (e.g. /dashboard/bookings).
  const redirectTo = safeRedirect(searchParams.get("redirect"));

  const goToRedirect = () => hardNavigate(redirectTo);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = async (values: LoginValues) => {
    try {
      await login(values);
      toast.success("Welcome back!");
      goToRedirect();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Login failed");
    }
  };

  return (
    <Card className="w-full max-w-md border-white/70 bg-white/70 shadow-xl shadow-primary/10 backdrop-blur-md dark:border-white/10 dark:bg-white/5">
      <CardHeader>
        <CardTitle className="text-2xl font-extrabold">Login</CardTitle>
        <CardDescription>Login to book turfs and manage your bookings.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
            <FieldError message={errors.email?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" autoComplete="current-password" {...form.register("password")} />
            <FieldError message={errors.password?.message} />
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Logging in..." : "Login"}
          </Button>
        </form>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <Separator className="flex-1" /> OR <Separator className="flex-1" />
        </div>
        <GoogleButton onSuccess={goToRedirect} />

        <p className="text-center text-sm text-muted-foreground">
          New here?{" "}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
