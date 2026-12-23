import request from 'supertest';

import { app } from '../src/app';

export const TEST_ACCOUNTS = {
  ADMIN: { email: 'admin@khelaghor.dev', password: 'Admin@123' },
  OWNER: { email: 'owner@khelaghor.dev', password: 'Owner@123' },
  OWNER2: { email: 'owner2@khelaghor.dev', password: 'Owner@123' },
  PLAYER: { email: 'player@khelaghor.dev', password: 'Player@123' },
  PLAYER2: { email: 'player2@khelaghor.dev', password: 'Player@123' },
};

// Logs in and returns a supertest agent that keeps the cookie for the next requests.
export const loginAs = async (account: keyof typeof TEST_ACCOUNTS) => {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/login').send(TEST_ACCOUNTS[account]);
  if (res.status !== 200) throw new Error(`Login failed for ${account}: ${res.status}`);
  return agent;
};
