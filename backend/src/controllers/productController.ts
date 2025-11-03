import { Request, Response, NextFunction } from 'express';
import { Error as MongooseError } from 'mongoose';
import Product from '../models/product';
import BadRequestError from '../errors/BadRequestError';
import ConflictError from '../errors/ConflictError';
import InternalServerError from '../errors/InternalServerError';

export const getProducts = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const products = await Product.find();

    return res.status(200).json({
      items: products,
      total: products.length,
    });
  } catch (error) {
    return next(
      new InternalServerError('Произошла ошибка при получении товаров'),
    );
  }
};

export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const {
      title, image, category, description, price,
    } = req.body;

    if (!title || !image || !category) {
      return next(
        new BadRequestError('Поля title, image и category обязательны'),
      );
    }

    const product = new Product({
      title,
      image,
      category,
      description,
      price,
    });
    const savedProduct = await product.save();

    return res.status(201).json(savedProduct);
  } catch (error) {
    if (error instanceof MongooseError.ValidationError) {
      return next(
        new BadRequestError('Ошибка валидации данных при создании товара'),
      );
    }

    if (error instanceof Error && error.message.includes('E11000')) {
      return next(new ConflictError('Товар с таким названием уже существует'));
    }

    return next(new InternalServerError('Ошибка при создании товара'));
  }
};
