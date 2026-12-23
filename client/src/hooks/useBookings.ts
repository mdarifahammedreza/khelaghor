"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient, type UseQueryOptions } from "@tanstack/react-query";

import { apiFetch } from "@/lib/api";
import type { Booking, BookingStatus, ItemResponse, ListResponse, MessageResponse } from "@/types";

type ListParams = { status?: BookingStatus; page: number };

const toQuery = (params: ListParams) => {
  const query = new URLSearchParams({ page: String(params.page) });
  if (params.status) query.set("status", params.status);
  return query.toString();
};

export function useMyBookings(params: ListParams) {
  return useQuery({
    queryKey: ["bookings", "me", params],
    queryFn: () => apiFetch<ListResponse<Booking>>(`/bookings/me?${toQuery(params)}`),
    placeholderData: keepPreviousData,
  });
}

export function useOwnerBookings(params: ListParams) {
  return useQuery({
    queryKey: ["bookings", "owner", params],
    queryFn: () => apiFetch<ListResponse<Booking>>(`/owner/bookings?${toQuery(params)}`),
    placeholderData: keepPreviousData,
  });
}

type BookingQueryOptions = Pick<UseQueryOptions<ItemResponse<Booking>>, "refetchInterval">;

export function useBooking(id: string | null, options: BookingQueryOptions = {}) {
  return useQuery({
    queryKey: ["booking", id],
    queryFn: () => apiFetch<ItemResponse<Booking>>(`/bookings/${id}`),
    enabled: Boolean(id),
    ...options,
  });
}

// Booking changes affect lists, slots and stats, so refresh all of them.
function useInvalidateBookings() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["bookings"] });
    queryClient.invalidateQueries({ queryKey: ["booking"] });
    queryClient.invalidateQueries({ queryKey: ["slots"] });
    queryClient.invalidateQueries({ queryKey: ["stats"] });
  };
}

export function useCreateBooking() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: (input: { turfId: string; date: string; startHour: number }) =>
      apiFetch<ItemResponse<Booking>>("/bookings", { method: "POST", body: JSON.stringify(input) }),
    onSettled: invalidate,
  });
}

export function useCancelBooking() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: (id: string) => apiFetch<ItemResponse<Booking>>(`/bookings/${id}/cancel`, { method: "PATCH" }),
    onSuccess: invalidate,
  });
}

export function useDeleteBooking() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: (id: string) => apiFetch<MessageResponse>(`/bookings/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}

export function useOwnerChangeStatus() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: "APPROVED" | "COMPLETED" | "CANCELLED" }) =>
      apiFetch<ItemResponse<Booking>>(`/owner/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    onSuccess: invalidate,
  });
}
