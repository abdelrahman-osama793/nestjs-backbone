import { Expose } from "class-transformer";

// UserDto is a Data Transfer Object (DTO) that defines the structure of the data required to create a new user.
export class UserDto {
  @Expose()
  id: number;

  @Expose()
  firstName: string;

  @Expose()
  lastName: string;

  @Expose()
  email: string;
}
