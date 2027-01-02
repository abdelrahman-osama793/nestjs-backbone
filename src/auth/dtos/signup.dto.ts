import { IsEmail, IsNotEmpty, MinLength, IsString } from 'class-validator';
import { IsPassword } from './is-password.decorator.js';

export class SignUpDto {
  @IsEmail()
  @IsNotEmpty()
  @IsString()
  email: string;

  @IsNotEmpty()
  @MinLength(3)
  @IsString()
  firstName: string;

  @IsNotEmpty()
  @MinLength(3)
  @IsString()
  lastName: string;

  @IsPassword()
  password: string;
}