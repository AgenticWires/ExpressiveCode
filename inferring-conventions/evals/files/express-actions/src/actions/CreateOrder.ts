import { db } from '../lib/db';

export class CreateOrder {
  async execute(input: { id?: string; [k: string]: unknown }) {
    const { rows } = await db.query('select * from orders where id = $1', [input.id]);
    // domain logic for CreateOrder lives here
    return rows[0];
  }
}
