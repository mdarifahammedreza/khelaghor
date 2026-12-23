"use client";

import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { FieldError } from "@/components/common/FieldError";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { ApiError } from "@/lib/api";
import { registerSchema, type RegisterValues } from "@/lib/validators/auth";
import { hardNavigate } from "@/lib/navigation";
import { useAuth } from "@/providers/AuthProvider";

export function RegisterForm() {
  const { register: registerUser } = useAuth();

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "", role: "PLAYER" },
  });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = async (values: RegisterValues) => {
    try {
      await registerUser({ name: values.name, email: values.email, password: values.password, role: values.role });
      toast.success("Account created!");
      hardNavigate("/dashboard");
    } catch (error) {
      if (error instanceof ApiError && error.errors) {
        // Show server field errors (400) under the matching inputs.
        for (const [field, messages] of Object.entries(error.errors)) {
          form.setError(field as keyof RegisterValues, { message: messages?.[0] });
        }
      }
      toast.error(error instanceof ApiError ? error.message : "Registration failed");
    }
  };

  return (
    <Card className="w-full max-w-md border-white/70 bg-white/70 shadow-xl shadow-primary/10 backdrop-blur-md dark:border-white/10 dark:bg-white/5">
      <CardHeader>
        <CardTitle className="text-2xl font-extrabold">Create account</CardTitle>
        <CardDescription>Book turfs as a player, or list your own turf as an owner.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" autoComplete="name" {...form.register("name")} />
            <FieldError message={errors.name?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
            <FieldError message={errors.email?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" autoComplete="new-password" {...form.register("password")} />
            <p className="text-xs text-muted-foreground">At least 6 characters, one uppercase letter and one number.</p>
            <FieldError message={errors.password?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm password</Label>
            <Input id="confirmPassword" type="password" autoComplete="new-password" {...form.register("confirmPassword")} />
            <FieldError message={errors.confirmPassword?.message} />
          </div>
          <div className="space-y-2">
            <Label>I want to</Label>
            {/* RadioGroup is not a native input, so react-hook-form controls it with Controller. */}
            <Controller
              control={form.control}
              name="role"
              render={({ field }) => (
                <RadioGroup value={field.value} onValueChange={field.onChange} className="grid grid-cols-2 gap-3">
                  <Label className="flex cursor-pointer items-center gap-2 rounded-md border p-3 font-normal">
                    <RadioGroupItem value="PLAYER" /> Book turfs (Player)
                  </Label>
                  <Label className="flex cursor-pointer items-center gap-2 rounded-md border p-3 font-normal">
                    <RadioGroupItem value="OWNER" /> List my turf (Owner)
                  </Label>
                </RadioGroup>
              )}
            />
            <FieldError message={errors.role?.message} />
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Create account"}
          </Button>
        </form>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <Separator className="flex-1" /> OR <Separator className="flex-1" />
        </div>
        <GoogleButton onSuccess={() => hardNavigate("/dashboard")} />

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Login
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
