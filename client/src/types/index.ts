// Same names as the Prisma enums on the server.
export type Role = "PLAYER" | "OWNER" | "ADMIN";
export type Sport = "FOOTBALL" | "CRICKET" | "BADMINTON";
export type BookingStatus = "PENDING" | "PAID" | "APPROVED" | "COMPLETED" | "CANCELLED";
export type PaymentStatus = "INITIATED" | "VALID" | "FAILED" | "CANCELLED";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  photoUrl: string | null;
  isBlocked: boolean;
  createdAt: string;
};

export type ListMeta = { page: number; limit: number; total: number; totalPages: number };

export type ItemResponse<T> = { data: T };
export type ListResponse<T> = { data: T[]; meta: ListMeta };
export type MessageResponse = { message: string };
