import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { HeartRateService } from './heart-rate.service';
import { CreateHeartRateDto } from './dto/create-heart-rate.dto';

@Controller('heart-rate')
export class HeartRateController {
  constructor(private hrService: HeartRateService) {}

  @Post()
  add(@Body() body: CreateHeartRateDto) {
    return this.hrService.addHeartRate(body.userId, body.bpm);
  }

  @Get('user/:id')
  getUser(@Param('id', ParseIntPipe) id: number) {
    return this.hrService.getUserHeartRates(id);
  }

  @Delete('user/:id')
  deleteUser(@Param('id', ParseIntPipe) id: number) {
    return this.hrService.deleteUserHeartRates(id);
  }
}
