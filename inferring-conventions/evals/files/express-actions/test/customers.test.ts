import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';

vi.mock('../src/lib/db', () => ({ db: { query: vi.fn(async () => ({ rows: [{ id: 'x' }] })) } }));

describe('customers', () => {
  it('responds', async () => {
    const res = await request(app).post('/customers').send({});
    expect(res.status).toBeLessThan(500);
  });
});
