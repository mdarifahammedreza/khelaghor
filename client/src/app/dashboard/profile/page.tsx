"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { FieldError } from "@/components/common/FieldError";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { initials } from "@/components/layout/UserMenu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { profileSchema, type ProfileValues } from "@/lib/validators/profile";
import { useAuth } from "@/providers/AuthProvider";
import type { ItemResponse, User } from "@/types";

function ProfileForm({ user }: { user: User }) {
  const { refresh } = useAuth();
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, photoUrl: user.photoUrl ?? "" },
  });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = async (values: ProfileValues) => {
    try {
      await apiFetch<ItemResponse<User>>("/users/me", { method: "PATCH", body: JSON.stringify(values) });
      await refresh();
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not update profile");
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" {...form.register("name")} />
        <FieldError message={errors.name?.message} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="photoUrl">Photo URL (optional)</Label>
        <Input id="photoUrl" placeholder="https://..." {...form.register("photoUrl")} />
        <FieldError message={errors.photoUrl?.message} />
      </div>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Save profile"}
      </Button>
    </form>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" description="Update your name and photo." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardContent className="flex flex-col items-center gap-3 text-center">
            <Avatar className="size-20">
              {user.photoUrl && <AvatarImage src={user.photoUrl} alt={user.name} />}
              <AvatarFallback className="text-xl">{initials(user.name)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <Badge>{user.role}</Badge>
            <p className="text-xs text-muted-foreground">Member since {formatDate(user.createdAt)}</p>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardContent>
            <ProfileForm user={user} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
