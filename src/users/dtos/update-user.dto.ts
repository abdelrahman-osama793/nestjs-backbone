import { IsEmail, IsOptional, IsString } from "class-validator";

// UpdateUserDto is a Data Transfer Object (DTO) that defines the structure of the data required to update an existing user.
export class UpdateUserDto {
  @IsEmail()
  @IsOptional()
  email: string;

  @IsString()
  @IsOptional()
  password: string;
}
