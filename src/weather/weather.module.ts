import { Module } from '@nestjs/common';
import { WeatherService } from './weather.service';
import { WeatherController } from './weather.controller';
import { ConfigService } from '@nestjs/config';

@Module({
  controllers: [WeatherController],
  providers: [WeatherService, ConfigService],
})
export class WeatherModule {}
