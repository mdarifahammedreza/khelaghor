import type { Metadata } from "next";

import { PaymentResult } from "@/components/payments/PaymentResult";

export const metadata: Metadata = { title: "Payment failed" };

// SSLCommerz -> our server -> 303 redirect here with ?booking=<id>.
export default async function PaymentFailPage({ searchParams }: PageProps<"/payment/fail">) {
  const { booking } = await searchParams;
  return <PaymentResult kind="fail" bookingId={typeof booking === "string" ? booking : null} />;
}
