import express from 'express';
import { orders } from './routes/orders';
import { customers } from './routes/customers';
import { payments } from './routes/payments';
export const app = express().use(express.json()).use(orders, customers, payments);
