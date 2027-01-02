import { applyDecorators } from '@nestjs/common';
import { IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';

// The rules for choosing a password, shared by sign up and password update.
export function IsPassword() {
  return applyDecorators(
    IsNotEmpty(),
    IsString(),
    MinLength(8),
    Matches(/(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).+/, {
      message: 'Password must contain at least one letter, one number and one special character',
    }),
  );
}
