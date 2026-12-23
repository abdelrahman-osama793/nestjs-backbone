import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from './users.entity.js';
import { InjectRepository } from '@nestjs/typeorm';

// Injectable is a decorator that marks the UsersService class as a provider that can be injected into other classes.
@Injectable()
export class UsersService {

  // InjectRepository is a decorator that allows us to inject the repository for the User entity into the UsersService class. 
  // This allows us to perform database operations on the User entity using the repository methods provided by TypeORM.
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  create(email: string, password: string) {
    const user = this.repo.create({ email, password });
    
    this.repo.save(user);

    return {message: 'User created successfully'  };
  } 
}
