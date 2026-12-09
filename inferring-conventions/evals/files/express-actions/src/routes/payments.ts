import { Router } from 'express';
import { RefundPayment } from '../actions/RefundPayment';

export const payments = Router();

payments.post('/payments/:id/refund', async (req, res) => {
  if (!req.body || typeof req.body.amount !== 'number' || req.body.amount <= 0) {
    return res.status(422).json({ error: 'amount must be positive' });
  }
  res.json(await new RefundPayment().execute({ id: req.params.id, amount: req.body.amount }));
});
