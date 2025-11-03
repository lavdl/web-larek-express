import express from 'express';
import createOrder from '../controllers/orderController';
import validateOrder from '../validation/orderValidation';

const router = express.Router();

router.post('/', validateOrder, createOrder);

export default router;
