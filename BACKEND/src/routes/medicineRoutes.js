import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import * as controller from '../controllers/medicineController.js';
const router = Router();
router.use(requireAuth);
router.route('/').get(controller.list).post(controller.create);
router.route('/:id').get(controller.get).put(controller.update).delete(controller.remove);
router.patch('/:id/taken', controller.markTaken);
export default router;
