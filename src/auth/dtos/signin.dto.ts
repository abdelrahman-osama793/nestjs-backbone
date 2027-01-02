import { IsEmail, IsString } from "class-validator";

// signInDto is a Data Transfer Object (DTO) that defines the structure of the data required to sign in a user.
export class SignInDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;
}
