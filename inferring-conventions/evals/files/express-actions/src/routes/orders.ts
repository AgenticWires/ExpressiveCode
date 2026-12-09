import { Router } from 'express';
import { z } from 'zod';
import { CreateOrder } from '../actions/CreateOrder';
import { CancelOrder } from '../actions/CancelOrder';

const CreateOrderBody = z.object({ customerId: z.string().uuid(), items: z.array(z.string()).min(1) });
export const orders = Router();

orders.post('/orders', async (req, res) => {
  const body = CreateOrderBody.parse(req.body);
  res.status(201).json(await new CreateOrder().execute(body));
});

orders.post('/orders/:id/cancel', async (req, res) => {
  if (typeof req.params.id !== 'string' || req.params.id.length !== 36) return res.status(422).json({ error: 'bad id' });
  res.json(await new CancelOrder().execute({ id: req.params.id }));
});
