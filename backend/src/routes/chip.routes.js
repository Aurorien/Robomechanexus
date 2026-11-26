import express from 'express';
import * as chipController from '../controllers/chip.controller.js';
import { validate } from '../middleware/validator.js';
import { createChipSchema, chipIdSchema } from '../schemas/chip.schema.js';

const router = express.Router();

router.get('/', chipController.getChips);
router.post('/', validate(createChipSchema), chipController.createChip);
router.delete('/:id', validate(chipIdSchema, 'params'), chipController.deleteChip);

export default router;
