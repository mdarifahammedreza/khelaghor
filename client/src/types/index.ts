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

export type Turf = {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  area: string;
  address: string;
  sport: Sport;
  pricePerHour: number;
  openHour: number;
  closeHour: number;
  images: string[];
  isActive: boolean;
  createdAt: string;
  owner?: { id: string; name: string };
  _count?: { bookings: number };
};

export type Slot = { startHour: number; label: string; isBooked: boolean; isPast: boolean };
export type SlotsResponse = { date: string; price: number; slots: Slot[] };

export type Booking = {
  id: string;
  playerId: string;
  turfId: string;
  date: string;
  startHour: number;
  amount: number;
  status: BookingStatus;
  holdUntil: string;
  createdAt: string;
  turf: { id: string; name: string; area: string; ownerId: string; images: string[] };
  player: { id: string; name: string; email: string };
  // Every payment attempt, newest first. payments[0] is the latest.
  payments: { id: string; tranId: string; status: PaymentStatus; amount: number; paidAt: string | null }[];
};

export type Stats = {
  role: Role;
  cards: { label: string; value: number; format: "number" | "currency" }[];
  seriesLabel: string;
  series: { date: string; value: number }[];
  breakdownLabel: string;
  breakdown: { name: string; value: number }[];
};
