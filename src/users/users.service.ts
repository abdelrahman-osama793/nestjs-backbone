import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from './users.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { UpdateUserDto } from './dtos/update-user.dto.js';

// Injectable is a decorator that marks the UsersService class as a provider that can be injected into other classes.
@Injectable()
export class UsersService {

  // InjectRepository is a decorator that allows us to inject the repository for the User entity into the UsersService class. 
  // This allows us to perform database operations on the User entity using the repository methods provided by TypeORM.
  constructor(@InjectRepository(User) private userRepository: Repository<User>) { }

  async create(firstName: string, lastName: string, email: string, password: string) {
    try {

      // The create method is responsible for creating a new user instance. 
      // It takes an email and password as parameters, creates a new User entity using the repository's create method, 
      // and then saves the entity to the database using the repository's save method.
      const user = this.userRepository.create({ firstName, lastName, email, password });

      await this.userRepository.save(user);

      return user;

    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new Error('Error creating user: ' + message);
    }
  }

  async findOne(id: number): Promise<User | null> {
    try {

      const user = await this.userRepository.findOneBy({ id });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      return user;

    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new Error('Error finding user: ' + message);
    }
  }

  async findAll(): Promise<User[]> {
    try {

      // Without await, a failed query would skip the catch below.
      return await this.userRepository.find();

    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new Error('Error finding users: ' + message);
    }
  }

  async searchUsersByEmail(email: string): Promise<User | null> {
    try {

      const user = await this.userRepository.findOneBy({ email });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      return user;

    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new Error('Error finding user: ' + message);
    }
  }

  // Partial<UpdateUserDto> is a TypeScript utility type that makes all properties of the UpdateUserDto type optional.
  async update(id: number, attrs: Partial<UpdateUserDto>) {
    try {

      // The update method is responsible for updating an existing user instance. 
      // It takes an id and a partial UpdateUserDto object as parameters, finds the user by id using the repository's findOneBy method, 
      // updates the user's attributes with the provided attrs, and then saves the updated entity to the database using the repository's save method.
      const user = await this.userRepository.findOneBy({ id });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Nobody has proven they own the new address yet.
      if (attrs.email && attrs.email !== user.email) {
        user.isEmailVerified = false;
      }

      Object.assign(user, attrs);

      await this.userRepository.save(user);

      return { message: 'User updated successfully' };

    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new Error('Error updating user: ' + message);
    }
  }

  async remove(id: number) {
    try {

      // The remove method is responsible for removing an existing user instance. 
      // It takes an id as a parameter, finds the user by id using the repository's findOneBy method, 
      // and then removes the entity from the database using the repository's remove method.
      const user = await this.userRepository.findOneBy({ id });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      await this.userRepository.remove(user);

      return { message: 'User removed successfully' };

    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new Error('Error removing user: ' + message);
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    try {

      const user = await this.userRepository.findOneBy({ email });

      return user;

    } catch (error) {
      console.error('Error finding user by email:', error);

      const message = error instanceof Error ? error.message : String(error);
      throw new Error('Error finding user: ' + message);
    }
  }

  // Expects a hash, never a plain password: AuthService creates it.
  async setPasswordHash(id: number, passwordHash: string): Promise<void> {
    try {

      const result = await this.userRepository.update({ id }, { password: passwordHash });

      if (!result.affected) {
        throw new NotFoundException('User not found');
      }

    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new Error('Error updating password: ' + message);
    }
  }

  // Updates the user only if the email is still the one the link was sent to.
  // Returns false when the email changed since, or when the user is gone.
  async markEmailVerified(userId: number, email: string): Promise<boolean> {
    try {

      const result = await this.userRepository.update({ id: userId, email }, { isEmailVerified: true });

      return result.affected === 1;

    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error('Error while marking email as verified: ' + message);
    }
  }
}
