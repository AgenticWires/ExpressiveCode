import { db } from '../lib/db';

export class RegisterCustomer {
  async execute(input: { id?: string; [k: string]: unknown }) {
    const { rows } = await db.query('select * from customers where id = $1', [input.id]);
    // domain logic for RegisterCustomer lives here
    return rows[0];
  }
}
