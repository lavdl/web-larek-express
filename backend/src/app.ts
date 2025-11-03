import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import path from 'path';
import { errors } from 'celebrate';
import productRoutes from './routes/productRoutes';
import orderRoutes from './routes/orderRoutes';
import errorHandler from './middlewares/errorHandler';
import { requestLogger, errorLogger } from './middlewares/logger';
import NotFoundError from './errors/NotFoundError';
import config from './config';

const app = express();

app.use(cors({ origin: config.ORIGIN_ALLOW }));
app.use(express.json());
app.use(requestLogger);

app.use('/product', productRoutes);
app.use('/order', orderRoutes);
app.use(express.static(path.join(__dirname, 'public')));

app.use((req, _res, next) => {
  next(new NotFoundError(`Маршрут ${req.originalUrl} не найден`));
});

app.use(errorLogger);
app.use(errors());
app.use(errorHandler);

mongoose
  .connect(config.DB_ADDRESS)
  .then(() => {
    app.listen(config.PORT, () => console.log(`Server started on port ${config.PORT}`));
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error);
  });
