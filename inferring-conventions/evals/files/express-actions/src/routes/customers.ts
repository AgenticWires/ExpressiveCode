import { Router } from 'express';
import { z } from 'zod';
import { RegisterCustomer } from '../actions/RegisterCustomer';

const RegisterBody = z.object({ email: z.string().email(), name: z.string().min(1) });
export const customers = Router();

customers.post('/customers', async (req, res) => {
  const body = RegisterBody.parse(req.body);
  res.status(201).json(await new RegisterCustomer().execute(body));
});
