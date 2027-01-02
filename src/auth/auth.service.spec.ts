import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { EmailVerificationService } from '@nestjs/authentication';
import { UsersService } from '../users/users.service.js';
import { AuthService, hashPassword, verifyPassword } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;
  const usersService = { findByEmail: vi.fn(), create: vi.fn(), findOne: vi.fn(), setPasswordHash: vi.fn() };
  const emailVerificationService = { send: vi.fn(), verify: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: EmailVerificationService, useValue: emailVerificationService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('stores a hashed password and sends a verification link on sign up', async () => {
    usersService.findByEmail.mockResolvedValue(null);
    usersService.create.mockResolvedValue({ id: 1, email: 'a@example.com' });

    await service.signUp('Test', 'User', 'a@example.com', 'Passw0rd!');

    expect(usersService.create).toHaveBeenCalledWith(
      'Test', 'User', 'a@example.com', expect.stringMatching(/^[0-9a-f]{16}\.[0-9a-f]{128}$/),
    );
    expect(emailVerificationService.send).toHaveBeenCalledWith({ id: '1', email: 'a@example.com' });
  });

  it('still signs up when the verification email fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    usersService.findByEmail.mockResolvedValue(null);
    usersService.create.mockResolvedValue({ id: 1, email: 'a@example.com' });
    emailVerificationService.send.mockRejectedValue(new Error('SMTP down'));

    await expect(service.signUp('Test', 'User', 'a@example.com', 'Passw0rd!')).resolves.toEqual({
      message: 'User created successfully',
    });
  });

  it('signs in only with the right password', async () => {
    const user = { id: 1, password: await hashPassword('Passw0rd!') };
    usersService.findByEmail.mockResolvedValue(user);

    await expect(service.signIn('a@example.com', 'Passw0rd!')).resolves.toBe(user);
    await expect(service.signIn('a@example.com', 'wrong')).rejects.toThrow('Invalid credentials');
  });

  it('stores an updated password hashed', async () => {
    usersService.findOne.mockResolvedValue({ id: 1, password: await hashPassword('OldPass1!') });

    await service.updatePassword(1, 'OldPass1!', 'NewPass1!');

    const [id, hash] = usersService.setPasswordHash.mock.calls[0];
    expect(id).toBe(1);
    expect(await verifyPassword('NewPass1!', hash)).toBe(true);
    expect(await verifyPassword('OldPass1!', hash)).toBe(false);
  });

  it('does not update the password when the current one is wrong', async () => {
    usersService.findOne.mockResolvedValue({ id: 1, password: await hashPassword('OldPass1!') });

    await expect(service.updatePassword(1, 'wrong', 'NewPass1!')).rejects.toThrow('Current password is incorrect');
    expect(usersService.setPasswordHash).not.toHaveBeenCalled();
  });

  it('turns unexpected errors into a 500 without leaking details, and keeps HTTP errors', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});

    usersService.findOne.mockRejectedValue(new Error('db down'));
    await expect(service.updatePassword(1, 'a', 'b')).rejects.toMatchObject({
      status: 500, message: 'Error during password update',
    });

    usersService.findOne.mockRejectedValue(new NotFoundException('User not found'));
    await expect(service.updatePassword(1, 'a', 'b')).rejects.toMatchObject({ status: 404 });

    emailVerificationService.verify.mockRejectedValue(new Error('db down'));
    await expect(service.verifyEmail('token')).rejects.toMatchObject({
      status: 500, message: 'Error during email verification',
    });
  });

  it('rejects an invalid verification link', async () => {
    emailVerificationService.verify.mockResolvedValue(null);

    await expect(service.verifyEmail('nope')).rejects.toThrow('Invalid or expired link');
  });

  it('rejects sign up when the email is already in use', async () => {
    usersService.findByEmail.mockResolvedValue({ id: 1 });

    await expect(service.signUp('Test', 'User', 'a@example.com', 'Passw0rd!')).rejects.toThrow('Email already in use');
    expect(usersService.create).not.toHaveBeenCalled();
  });
});
