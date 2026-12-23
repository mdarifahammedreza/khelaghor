import type { Metadata } from "next";

import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <section className="flex justify-center px-4 py-16">
      <RegisterForm />
    </section>
  );
}
