import { Controller, Get, Query, HttpException, HttpStatus } from '@nestjs/common';
import { WeatherService } from './weather.service';

@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Get('city')
  async getWeatherByCity(
    @Query('city') city: string,
    @Query('country') country: string = 'RU',
    @Query('provider') provider: 'weatherapi' | 'openweather' = 'openweather'
  ) {
    if (!city) {
      throw new HttpException('City parameter is required', HttpStatus.BAD_REQUEST);
    }

    try {
      const data = await this.weatherService.getWeatherByCityUniversal(city, country, provider);
      return data;
    } catch (error) {
      throw new HttpException(
        `Failed to get weather for ${city}: ${error.message}`,
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }
  }

  @Get('coordinates')
  async getWeatherByCoords(
    @Query('lat') lat: number,
    @Query('lon') lon: number,
    @Query('provider') provider: 'weatherapi' | 'openweather' = 'openweather'
  ) {
    if (lat === undefined || lon === undefined) {
      throw new HttpException('Latitude and longitude parameters are required', HttpStatus.BAD_REQUEST);
    }

    try {
      const data = await this.weatherService.getWeatherByCoordsUniversal({ lat, lon }, provider);
      return data;
    } catch (error) {
      throw new HttpException(
        `Failed to get weather for coordinates: ${error.message}`,
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }
  }

  @Get('cities')
  async getWeatherForRussianCities(
    @Query('cities') cities: string | string[],
    @Query('provider') provider: 'weatherapi' | 'openweather' = 'openweather'
  ) {
    const citiesArray = Array.isArray(cities) ? cities : [cities];
    
    if (!citiesArray.length) {
      throw new HttpException('Cities parameter is required', HttpStatus.BAD_REQUEST);
    }

    try {
      let data;
      if (provider === 'weatherapi') {
        data = await this.weatherService.getWeatherForRussianCities(citiesArray);
      } else {
        data = await this.weatherService.getWeatherForRussianCitiesOpenWeather(citiesArray);
      }
      return data;
    } catch (error) {
      throw new HttpException(
        `Failed to get weather for cities: ${error.message}`,
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }
  }

  // Новые эндпоинты для конкретных провайдеров
  @Get('openweather/city')
  async getWeatherByCityOpenWeather(
    @Query('city') city: string,
    @Query('country') country: string = 'RU'
  ) {
    if (!city) {
      throw new HttpException('City parameter is required', HttpStatus.BAD_REQUEST);
    }

    try {
      const data = await this.weatherService.getWeatherByCityOpenWeather(city, country);
      return data;
    } catch (error) {
      throw new HttpException(
        `Failed to get weather for ${city}: ${error.message}`,
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }
  }

  @Get('weatherapi/city')
  async getWeatherByCityWeatherApi(
    @Query('city') city: string,
    @Query('country') country: string = 'RU'
  ) {
    if (!city) {
      throw new HttpException('City parameter is required', HttpStatus.BAD_REQUEST);
    }

    try {
      const data = await this.weatherService.getWeatherByCity(city, country);
      return data;
    } catch (error) {
      throw new HttpException(
        `Failed to get weather for ${city}: ${error.message}`,
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }
  }
}