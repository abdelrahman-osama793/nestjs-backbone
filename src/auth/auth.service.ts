import { BadRequestException, HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { EmailVerificationService } from '@nestjs/authentication';
import { UsersService } from '../users/users.service.js';
import { randomBytes, scrypt as _scrypt, timingSafeEqual } from 'crypto';
import { promisify } from 'util';

const scrypt = promisify(_scrypt);

// Hashes a password as "salt.hash", the format verifyPassword() checks against.
// We can also use a library like bcrypt, but for simplicity, we use the built-in crypto module in Node.js.
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(8).toString('hex');
  const hash = (await scrypt(password, salt, 64)) as Buffer;

  return salt + '.' + hash.toString('hex');
}

// Checks a password against a stored "salt.hash".
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, storedHash = ''] = stored.split('.');
  const expected = Buffer.from(storedHash, 'hex');
  const actual = (await scrypt(password, salt, 64)) as Buffer;

  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

@Injectable()
export class AuthService {

  constructor(
    private readonly usersService: UsersService,
    private readonly emailVerificationService: EmailVerificationService,
  ) { }

  async signUp(firstName: string, lastName: string, email: string, password: string) {
    try {
      const user = await this.usersService.findByEmail(email);

      if (user) {
        throw new BadRequestException('Email already in use');
      }

      // Hash the password before storing it in the database
      const hashedPassword = await hashPassword(password);

      const newUser = await this.usersService.create(firstName, lastName, email, hashedPassword);

      // The account exists at this point, so a mail failure must not fail the sign up.
      try {
        await this.emailVerificationService.send({ id: String(newUser.id), email: newUser.email });
      } catch (error) {
        console.error('Error sending verification email:', error);
      }

      return { message: 'User created successfully' };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      console.log(error);
      throw new InternalServerErrorException('Error during sign up');
    }
  }

  async verifyEmail(token: string) {
    try {
      const verified = await this.emailVerificationService.verify(token);

      if (!verified) {
        throw new BadRequestException('Invalid or expired link');
      }

      return { message: 'Email verified successfully' };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      console.log(error);
      throw new InternalServerErrorException('Error during email verification');
    }
  }

  // Asks for the current password, so knowing a user's id isn't enough to take over the account.
  async updatePassword(userId: number, currentPassword: string, newPassword: string) {
    try {
      const user = await this.usersService.findOne(userId);

      if (!user || !(await verifyPassword(currentPassword, user.password))) {
        throw new BadRequestException('Current password is incorrect');
      }

      await this.usersService.setPasswordHash(userId, await hashPassword(newPassword));

      return { message: 'Password updated successfully' };
    } catch (error) {
      // HttpException also covers the NotFoundException from findOne().
      if (error instanceof HttpException) {
        throw error;
      }

      console.log(error);
      throw new InternalServerErrorException('Error during password update');
    }
  }

  async signIn(email: string, password: string) {
    try {
      const user = await this.usersService.findByEmail(email);

      if (!user) {
        throw new BadRequestException('Invalid credentials');
      }

      if (!(await verifyPassword(password, user.password))) {
        throw new BadRequestException('Invalid credentials');
      }

      return user;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      console.log(error);
      throw new InternalServerErrorException('Error during sign in');
    }
  } 

}
