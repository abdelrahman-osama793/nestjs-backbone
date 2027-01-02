import { IsString } from 'class-validator';
import { IsPassword } from './is-password.decorator.js';

export class UpdatePasswordDto {
  @IsString()
  currentPassword: string;

  @IsPassword()
  newPassword: string;
}
