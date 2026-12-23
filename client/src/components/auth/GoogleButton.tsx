"use client";

import { GoogleLogin } from "@react-oauth/google";
import { toast } from "sonner";

import { ApiError } from "@/lib/api";
import { useAuth } from "@/providers/AuthProvider";

// Google gives us an ID token (credential). The server verifies it and sets our own JWT cookie.
export function GoogleButton({ onSuccess }: { onSuccess: () => void }) {
  const { loginWithGoogle } = useAuth();

  if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) return null;

  return (
    <div className="flex justify-center">
      <GoogleLogin
        onSuccess={async (response) => {
          if (!response.credential) return;
          try {
            await loginWithGoogle(response.credential);
            toast.success("Logged in with Google");
            onSuccess();
          } catch (error) {
            toast.error(error instanceof ApiError ? error.message : "Google login failed");
          }
        }}
        onError={() => toast.error("Google login failed")}
      />
    </div>
  );
}
