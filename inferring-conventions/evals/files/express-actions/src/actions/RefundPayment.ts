import { db } from '../lib/db';

export class RefundPayment {
  async execute(input: { id?: string; [k: string]: unknown }) {
    const { rows } = await db.query('select * from payments where id = $1', [input.id]);
    // domain logic for RefundPayment lives here
    return rows[0];
  }
}
