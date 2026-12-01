import { IsInt, Min, Max } from 'class-validator';

export class CreateHeartRateDto {
  @IsInt()
  @Min(1)
  userId: number;

  @IsInt()
  @Min(30)
  @Max(200)
  bpm: number;
}
