import type { Metadata } from "next";

import { PaymentResult } from "@/components/payments/PaymentResult";

export const metadata: Metadata = { title: "Payment cancelled" };

// SSLCommerz -> our server -> 303 redirect here with ?booking=<id>.
export default async function PaymentCancelPage({ searchParams }: PageProps<"/payment/cancel">) {
  const { booking } = await searchParams;
  return <PaymentResult kind="cancel" bookingId={typeof booking === "string" ? booking : null} />;
}
