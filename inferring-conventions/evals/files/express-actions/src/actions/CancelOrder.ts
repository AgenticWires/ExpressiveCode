import { db } from '../lib/db';

export class CancelOrder {
  async execute(input: { id?: string; [k: string]: unknown }) {
    const { rows } = await db.query('select * from orders where id = $1', [input.id]);
    // domain logic for CancelOrder lives here
    return rows[0];
  }
}
