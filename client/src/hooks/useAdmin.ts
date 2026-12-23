"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiFetch } from "@/lib/api";
import type { Booking, ItemResponse, ListResponse, PaymentStatus, Role, Turf, User } from "@/types";

export type AdminPayment = {
  id: string;
  tranId: string;
  valId: string | null;
  amount: number;
  status: PaymentStatus;
  paidAt: string | null;
  reviewNote: string | null;
  createdAt: string;
  booking: {
    id: string;
    date: string;
    startHour: number;
    status: Booking["status"];
    turf: { name: string };
    player: { name: string; email: string };
  };
};

export type AdminTurf = Turf & { owner: { id: string; name: string; email: string } };

// Builds "?page=1&search=x" and leaves out empty values.
const toQuery = (params: Record<string, string | number | undefined>) => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  return query.toString();
};

type Params = Record<string, string | number | undefined>;

export function useAdminUsers(params: Params) {
  return useQuery({
    queryKey: ["admin", "users", params],
    queryFn: () => apiFetch<ListResponse<User>>(`/admin/users?${toQuery(params)}`),
    placeholderData: keepPreviousData,
  });
}

export function useAdminTurfs(params: Params) {
  return useQuery({
    queryKey: ["admin", "turfs", params],
    queryFn: () => apiFetch<ListResponse<AdminTurf>>(`/admin/turfs?${toQuery(params)}`),
    placeholderData: keepPreviousData,
  });
}

export function useAdminBookings(params: Params) {
  return useQuery({
    queryKey: ["admin", "bookings", params],
    queryFn: () => apiFetch<ListResponse<Booking>>(`/admin/bookings?${toQuery(params)}`),
    placeholderData: keepPreviousData,
  });
}

export function useAdminPayments(params: Params) {
  return useQuery({
    queryKey: ["admin", "payments", params],
    queryFn: () => apiFetch<ListResponse<AdminPayment>>(`/admin/payments?${toQuery(params)}`),
    placeholderData: keepPreviousData,
  });
}

function useInvalidateAdmin() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["admin"] });
    queryClient.invalidateQueries({ queryKey: ["stats"] });
    queryClient.invalidateQueries({ queryKey: ["turfs"] });
  };
}

export function useChangeRole() {
  const invalidate = useInvalidateAdmin();
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: Role }) =>
      apiFetch<ItemResponse<User>>(`/admin/users/${id}/role`, { method: "PATCH", body: JSON.stringify({ role }) }),
    onSuccess: invalidate,
  });
}

export function useSetBlocked() {
  const invalidate = useInvalidateAdmin();
  return useMutation({
    mutationFn: ({ id, isBlocked }: { id: string; isBlocked: boolean }) =>
      apiFetch<ItemResponse<User>>(`/admin/users/${id}/block`, { method: "PATCH", body: JSON.stringify({ isBlocked }) }),
    onSuccess: invalidate,
  });
}

export function useSetTurfActive() {
  const invalidate = useInvalidateAdmin();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      apiFetch<ItemResponse<Turf>>(`/admin/turfs/${id}/active`, { method: "PATCH", body: JSON.stringify({ isActive }) }),
    onSuccess: invalidate,
  });
}

export function useAdminCancelBooking() {
  const invalidate = useInvalidateAdmin();
  return useMutation({
    mutationFn: (id: string) => apiFetch<ItemResponse<Booking>>(`/admin/bookings/${id}/cancel`, { method: "PATCH" }),
    onSuccess: invalidate,
  });
}
