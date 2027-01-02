import { IsEmail, IsOptional, IsString } from "class-validator";

// UpdateUserDto is a Data Transfer Object (DTO) that defines the structure of the data required to update an existing user.
// The password isn't here: it is updated through PATCH /auth/password/:id.
export class UpdateUserDto {
  @IsEmail()
  @IsOptional()
  email: string;

  @IsString()
  @IsOptional()
  firstName: string;

  @IsString()
  @IsOptional()
  lastName: string;
}
