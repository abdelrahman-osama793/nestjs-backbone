import { IsEmail, IsString } from "class-validator";

// CreateUserDto is a Data Transfer Object (DTO) that defines the structure of the data required to create a new user.
export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;
}
