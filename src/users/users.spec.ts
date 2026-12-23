import { User } from './users.entity.js';

describe('Users', () => {
  it('should be defined', () => {
    expect(new User()).toBeDefined();
  });
});
