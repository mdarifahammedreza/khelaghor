import type { Request, Response } from 'express';

import type { ListBookingsQuery } from './bookings.schema';
import * as bookingsService from './bookings.service';

export const create = async (req: Request, res: Response) => {
  const booking = await bookingsService.createBooking(req.user!.id, req.body);
  res.status(201).json({ data: booking });
};

export const listMine = async (req: Request, res: Response) => {
  const result = await bookingsService.listMyBookings(req.user!.id, req.validatedQuery as ListBookingsQuery);
  res.json(result);
};

export const getById = async (req: Request, res: Response) => {
  const booking = await bookingsService.getBooking(String(req.params.id), req.user!);
  res.json({ data: booking });
};

export const cancelMine = async (req: Request, res: Response) => {
  const booking = await bookingsService.changeStatus(String(req.params.id), req.user!, 'CANCELLED');
  res.json({ data: booking });
};

export const removeMine = async (req: Request, res: Response) => {
  await bookingsService.deleteMyBooking(String(req.params.id), req.user!.id);
  res.json({ message: 'Booking deleted' });
};

export const listForOwner = async (req: Request, res: Response) => {
  const result = await bookingsService.listOwnerBookings(req.user!.id, req.validatedQuery as ListBookingsQuery);
  res.json(result);
};

export const ownerChangeStatus = async (req: Request, res: Response) => {
  const booking = await bookingsService.changeStatus(String(req.params.id), req.user!, req.body.status);
  res.json({ data: booking });
};
