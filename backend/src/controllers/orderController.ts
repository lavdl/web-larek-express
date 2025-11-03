import mongoose from 'mongoose';
import { faker } from '@faker-js/faker';
import { Request, Response, NextFunction } from 'express';
import Product from '../models/product';
import BadRequestError from '../errors/BadRequestError';
import InternalServerError from '../errors/InternalServerError';

const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      _payment, _email, _phone, _address, total, items,
    } = req.body;

    const invalidId = items.find(
      (id: string) => !mongoose.Types.ObjectId.isValid(id),
    );
    if (invalidId) {
      return next(new BadRequestError(`Товар с id ${invalidId} не найден`));
    }

    const products = await Product.find({ _id: { $in: items } });

    if (products.length !== items.length) {
      const existingIds = products.map((p) => p._id.toString());
      const missingIds = items.filter(
        (id: string) => !existingIds.includes(id),
      );
      return next(new BadRequestError(`Товар с id ${missingIds[0]} не найден`));
    }

    const notForSale = products.filter((p) => p.price === null);
    if (notForSale.length > 0) {
      return next(
        new BadRequestError(`Товар с id ${notForSale[0]._id} не продается`),
      );
    }

    const totalPrice = products.reduce((sum, p) => sum + (p.price || 0), 0);
    if (totalPrice !== total) {
      return next(new BadRequestError('Неверная сумма заказа'));
    }

    const orderId = faker.string.uuid();

    return res.status(200).json({
      id: orderId,
      total: totalPrice,
    });
  } catch (error) {
    return next(new InternalServerError('Ошибка при создании заказа'));
  }
};

export default createOrder;
