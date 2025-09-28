import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { WeatherModule } from './weather/weather.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // делает ConfigService доступным глобально
      envFilePath: '.env', // явно указываем путь к .env файлу
    }),
    WeatherModule,
  ],
})
export class AppModule {}