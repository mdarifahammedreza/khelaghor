"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiFetch } from "@/lib/api";
import type { TurfFormValues } from "@/lib/validators/turf";
import type { ItemResponse, ListResponse, MessageResponse, SlotsResponse, Turf } from "@/types";

export type TurfListParams = Record<string, string>;

export function useTurfs(params: TurfListParams) {
  return useQuery({
    queryKey: ["turfs", params],
    queryFn: () => apiFetch<ListResponse<Turf>>(`/turfs?${new URLSearchParams(params)}`),
    // Keep showing the old page while the next page loads, so the grid doesn't jump.
    placeholderData: keepPreviousData,
  });
}

export function useAreas() {
  return useQuery({
    queryKey: ["turfs", "areas"],
    queryFn: () => apiFetch<ItemResponse<string[]>>("/turfs/areas"),
    staleTime: 5 * 60_000,
  });
}

export function useTurf(id: string) {
  return useQuery({
    queryKey: ["turf", id],
    queryFn: () => apiFetch<ItemResponse<Turf>>(`/turfs/${id}`),
  });
}

export function useSlots(turfId: string, date: string) {
  return useQuery({
    queryKey: ["slots", turfId, date],
    queryFn: () => apiFetch<ItemResponse<SlotsResponse>>(`/turfs/${turfId}/slots?date=${date}`),
  });
}

export function useOwnerTurfs() {
  return useQuery({
    queryKey: ["owner", "turfs"],
    queryFn: () => apiFetch<ItemResponse<Turf[]>>("/owner/turfs"),
  });
}

// After any change to a turf, refetch every list that may show it.
function useInvalidateTurfs() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["turfs"] });
    queryClient.invalidateQueries({ queryKey: ["turf"] });
    queryClient.invalidateQueries({ queryKey: ["owner", "turfs"] });
  };
}

export function useCreateTurf() {
  const invalidate = useInvalidateTurfs();
  return useMutation({
    mutationFn: (values: TurfFormValues) =>
      apiFetch<ItemResponse<Turf>>("/turfs", { method: "POST", body: JSON.stringify(values) }),
    onSuccess: invalidate,
  });
}

export function useUpdateTurf(id: string) {
  const invalidate = useInvalidateTurfs();
  return useMutation({
    mutationFn: (values: Partial<TurfFormValues> & { isActive?: boolean }) =>
      apiFetch<ItemResponse<Turf>>(`/turfs/${id}`, { method: "PATCH", body: JSON.stringify(values) }),
    onSuccess: invalidate,
  });
}

export function useDeleteTurf() {
  const invalidate = useInvalidateTurfs();
  return useMutation({
    mutationFn: (id: string) => apiFetch<MessageResponse>(`/turfs/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}
