import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './users.entity.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  let service: UsersService;
  let user: User;

  beforeEach(async () => {
    user = Object.assign(new User(), {
      id: 1,
      email: 'a@example.com',
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: { findOneBy: vi.fn(async () => user), save: vi.fn(async (u: User) => u),
            find: vi.fn(async () => { throw new Error('db down'); }),
            update: vi.fn(async () => { throw new Error('db down'); }),
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('marks the email unverified only when the address changes', async () => {
    user.isEmailVerified = true;
    await service.update(1, { email: 'a@example.com' });
    expect(user.isEmailVerified).toBe(true);

    await service.update(1, { email: 'b@example.com' });
    expect(user.isEmailVerified).toBe(false);
  });

  it('catches database errors', async () => {
    await expect(service.findAll()).rejects.toThrow('Error finding users: db down');
    await expect(service.setPasswordHash(1, 'hash')).rejects.toThrow('Error updating password: db down');
    await expect(service.markEmailVerified(1, 'a@example.com')).rejects.toThrow('Error while marking email as verified: db down');
  });
});
