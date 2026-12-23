import { Body, Controller, Post } from '@nestjs/common';
import { CreateUserDto } from './dtos/create-user.dto.js';
import { UsersService } from './users.service.js';

// Controller is a decorator that marks the UsersController class as a controller that can handle incoming HTTP requests. 
// The 'users' parameter specifies the route prefix for all routes defined in this controller.
@Controller('users')
export class UsersController {

  constructor(private UsersService: UsersService) {}

  @Post('/signup')
  CreateUser(@Body() body: CreateUserDto): { message: string } {
    this.UsersService.create(body.email, body.password);
    
    return { message: 'User created successfully' };
  }

}
