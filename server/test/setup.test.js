import { test } from 'node:test';
import { contract } from '../testing/contract.js';
test('Executive interview setup validates and persists the approved HTTP examples',
  t => contract(t,'03-interview-setup.md'));
