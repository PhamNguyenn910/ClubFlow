import { test } from 'node:test';
import { contract } from '../testing/contract.js';
test('R1 campaign draft validation, publication and closing follow the approved HTTP examples',
  t => contract(t,'02-campaign.md'));
