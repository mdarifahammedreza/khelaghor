import { Router } from 'express';

import { optionalToken } from '../../middleware/optionalToken';
import { validate } from '../../middleware/validate';
import { verifyRole } from '../../middleware/verifyRole';
import { verifyToken } from '../../middleware/verifyToken';
import * as turfsController from './turfs.controller';
import { createTurfSchema, idParam, listTurfsQuery, slotsQuery, updateTurfSchema } from './turfs.schema';

export const turfsRouter = Router();

turfsRouter.get('/', validate({ query: listTurfsQuery }), turfsController.list);
// Must come before '/:id', otherwise Express would read "areas" as a turf id.
turfsRouter.get('/areas', turfsController.areas);
turfsRouter.get('/:id', optionalToken, validate({ params: idParam }), turfsController.getById);
turfsRouter.get('/:id/slots', validate({ params: idParam, query: slotsQuery }), turfsController.slots);

turfsRouter.post('/', verifyToken, verifyRole('OWNER'), validate({ body: createTurfSchema }), turfsController.create);
turfsRouter.patch(
  '/:id',
  verifyToken,
  verifyRole('OWNER'),
  validate({ params: idParam, body: updateTurfSchema }),
  turfsController.update,
);
turfsRouter.delete('/:id', verifyToken, verifyRole('OWNER', 'ADMIN'), validate({ params: idParam }), turfsController.remove);
