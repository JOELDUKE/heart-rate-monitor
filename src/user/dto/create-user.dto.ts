// user/dto/create-user.dto.ts
import { IsInt, IsString, Min, Max, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsInt()
  @Min(0)
  @Max(130)
  age: number;
}
