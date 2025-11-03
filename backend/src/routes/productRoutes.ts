import express from 'express';
import { getProducts, createProduct } from '../controllers/productController';
import validateProduct from '../validation/productValidation';

const router = express.Router();

router.get('/', getProducts);
router.post('/', validateProduct, createProduct);

export default router;
