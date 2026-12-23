"use client";

import { useMutation } from "@tanstack/react-query";

import { apiFetch } from "@/lib/api";
import { goToPaymentPage } from "@/lib/navigation";
import type { ItemResponse } from "@/types";

// Asks our server to start an SSLCommerz session for a booking, then sends the browser there.
// The amount is never sent from here: the server reads it from the booking.
export function useStartPayment() {
  return useMutation({
    mutationFn: (bookingId: string) =>
      apiFetch<ItemResponse<{ url: string }>>(`/payments/init/${bookingId}`, { method: "POST" }),
    onSuccess: (response) => goToPaymentPage(response.data.url),
  });
}
