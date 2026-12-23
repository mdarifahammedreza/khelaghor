import type { Request, Response } from 'express';

import * as bookingsService from '../bookings/bookings.service';
import type { ListAdminBookingsQuery, ListAdminTurfsQuery, ListPaymentsQuery, ListUsersQuery } from './admin.schema';
import * as adminService from './admin.service';

export const listUsers = async (req: Request, res: Response) => {
  res.json(await adminService.listUsers(req.validatedQuery as ListUsersQuery));
};

export const changeRole = async (req: Request, res: Response) => {
  const user = await adminService.changeRole(req.user!.id, String(req.params.id), req.body.role);
  res.json({ data: user });
};

export const setBlocked = async (req: Request, res: Response) => {
  const user = await adminService.setBlocked(req.user!.id, String(req.params.id), req.body.isBlocked);
  res.json({ data: user });
};

export const listTurfs = async (req: Request, res: Response) => {
  res.json(await adminService.listAllTurfs(req.validatedQuery as ListAdminTurfsQuery));
};

export const setTurfActive = async (req: Request, res: Response) => {
  const turf = await adminService.setTurfActive(String(req.params.id), req.body.isActive);
  res.json({ data: turf });
};

export const listBookings = async (req: Request, res: Response) => {
  res.json(await adminService.listAllBookings(req.validatedQuery as ListAdminBookingsQuery));
};

export const cancelBooking = async (req: Request, res: Response) => {
  // Same changeStatus as players and owners; the ADMIN row of the transitions map decides.
  const booking = await bookingsService.changeStatus(String(req.params.id), req.user!, 'CANCELLED');
  res.json({ data: booking });
};

export const listPayments = async (req: Request, res: Response) => {
  res.json(await adminService.listPayments(req.validatedQuery as ListPaymentsQuery));
};
