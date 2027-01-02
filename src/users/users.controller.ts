import { Body, Controller, Delete, Get, Param, Patch, Query } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { UpdateUserDto } from './dtos/update-user.dto.js';
import { Serialize } from '../interceptors/serialize.interceptor.js';
import { UserDto } from './dtos/user.dto.js';

// Controller is a decorator that marks the UsersController class as a controller that can handle incoming HTTP requests. 
// The 'users' parameter specifies the route prefix for all routes defined in this controller.
@Controller('users')
export class UsersController {

  constructor(private UsersService: UsersService) {}
  
  // The @Serialize(UserDto) decorator is used to apply the SerializeInterceptor to the findUserByEmail method.
  // This means that the response from this method will be transformed into an instance of the UserDto class before being sent back to the client.
  @Serialize(UserDto)
  @Get('/emails')
  async findUserByEmail(@Query('email') email: string) {
    const user = await this.UsersService.searchUsersByEmail(email);

    return user;
  }

  @Serialize(UserDto)
  @Get('/:id')
  async findUser(@Param('id') id: string) {
    const user = await this.UsersService.findOne(parseInt(id));

    return user;
  }

  @Serialize(UserDto)
  @Get()
  async findAllUsers() {
    const users = await this.UsersService.findAll();

    return users;
  }

  @Patch('/update/:id')
  async updateUser(@Param('id') id: string, @Body() attrs: UpdateUserDto) {
    const response = await this.UsersService.update(parseInt(id), attrs);

    return response;
  }

  @Delete('/delete/:id')
  async deleteUser(@Param('id') id: string) {
    const response = await this.UsersService.remove(parseInt(id));

    return response;
  }

}
