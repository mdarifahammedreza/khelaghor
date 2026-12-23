import type { Request, Response } from 'express';

import type { ListTurfsQuery } from './turfs.schema';
import * as turfsService from './turfs.service';

export const list = async (req: Request, res: Response) => {
  const result = await turfsService.listTurfs(req.validatedQuery as ListTurfsQuery);
  res.json(result);
};

export const areas = async (_req: Request, res: Response) => {
  const data = await turfsService.listAreas();
  res.json({ data });
};

export const getById = async (req: Request, res: Response) => {
  const turf = await turfsService.getTurfById(String(req.params.id), req.user);
  res.json({ data: turf });
};

export const slots = async (req: Request, res: Response) => {
  const { date } = req.validatedQuery as { date: string };
  const data = await turfsService.getSlots(String(req.params.id), date);
  res.json({ data });
};

export const create = async (req: Request, res: Response) => {
  const turf = await turfsService.createTurf(req.user!.id, req.body);
  res.status(201).json({ data: turf });
};

export const update = async (req: Request, res: Response) => {
  const turf = await turfsService.updateTurf(String(req.params.id), req.user!.id, req.body);
  res.json({ data: turf });
};

export const remove = async (req: Request, res: Response) => {
  await turfsService.deleteTurf(String(req.params.id), req.user!);
  res.json({ message: 'Turf deleted' });
};

export const listMine = async (req: Request, res: Response) => {
  const data = await turfsService.listOwnerTurfs(req.user!.id);
  res.json({ data });
};
