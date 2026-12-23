import type { Metadata } from "next";

import { PaymentResult } from "@/components/payments/PaymentResult";

export const metadata: Metadata = { title: "Payment successful" };

// SSLCommerz -> our server -> 303 redirect here with ?booking=<id>.
export default async function PaymentSuccessPage({ searchParams }: PageProps<"/payment/success">) {
  const { booking } = await searchParams;
  return <PaymentResult kind="success" bookingId={typeof booking === "string" ? booking : null} />;
}
