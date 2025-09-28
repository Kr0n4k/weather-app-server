import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WeatherData, Coordinates } from 'src/types/weather.type';
import axios from 'axios';

@Injectable()
export class WeatherService {
    private readonly logger = new Logger(WeatherService.name);
    private readonly weather_baseUrl = 'http://api.weatherapi.com/v1';
    private readonly open_weather_baseUrl = 'https://api.openweathermap.org/data/2.5';

    // Выносим получение API_KEY в геттеры для удобства
    private get weather_apiKey(): string {
        return this.configService.getOrThrow<string>('WEATHER_API_KEY');
    }

    private get open_weather_apiKey(): string {
        return this.configService.getOrThrow<string>('OPEN_WEATHER_API_KEY');
    }

    public constructor(private configService: ConfigService) {}

    private async makeRequest<T>(url: string): Promise<T> {
        try {
            this.logger.debug(`Making request to: ${url}`);
            const response = await axios.get<T>(url, {
                timeout: 5000,
            });
            return response.data;
        } catch (error) {
            this.logger.error(`Weather API request failed: ${error.message}`);
            throw new Error(`Weather API error: ${error.response?.data?.error?.message || error.message}`);
        }
    }

    // WeatherAPI методы
    async getWeatherByCity(city: string, country: string = 'RU'): Promise<WeatherData> {
        const query = country ? `${city},${country}` : city;
        const url = `${this.weather_baseUrl}/current.json?key=${this.weather_apiKey}&q=${encodeURIComponent(query)}&lang=ru`;
        const data = await this.makeRequest<any>(url);
        return this.transformWeatherApiData(data);
    }

    async getWeatherByCoords(coords: Coordinates): Promise<WeatherData> {
        const query = `${coords.lat},${coords.lon}`;
        const url = `${this.weather_baseUrl}/current.json?key=${this.weather_apiKey}&q=${query}&lang=ru`;
        const data = await this.makeRequest<any>(url);
        return this.transformWeatherApiData(data);
    }

    async getWeatherForRussianCities(cities: string[]): Promise<WeatherData[]> {
        const promises = cities.map(city => 
            this.getWeatherByCity(city, 'RU').catch(error => {
                this.logger.warn(`Failed to get weather for ${city}: ${error.message}`);
                return null;
            })
        );
        
        const results = await Promise.all(promises);
        return results.filter((result): result is WeatherData => result !== null);
    }

    // OpenWeather методы
    async getWeatherByCityOpenWeather(city: string, country: string = 'RU'): Promise<WeatherData> {
        const query = country ? `${city},${country}` : city;
        const url = `${this.open_weather_baseUrl}/weather?q=${encodeURIComponent(query)}&appid=${this.open_weather_apiKey}&units=metric&lang=ru`;
        const data = await this.makeRequest<WeatherData>(url);
        return data;
    }

    async getWeatherByCoordsOpenWeather(coords: Coordinates): Promise<WeatherData> {
        const url = `${this.open_weather_baseUrl}/weather?lat=${coords.lat}&lon=${coords.lon}&appid=${this.open_weather_apiKey}&units=metric&lang=ru`;
        const data = await this.makeRequest<WeatherData>(url);
        return data;
    }

    async getWeatherForRussianCitiesOpenWeather(cities: string[]): Promise<WeatherData[]> {
        const promises = cities.map(city => 
            this.getWeatherByCityOpenWeather(city, 'RU').catch(error => {
                this.logger.warn(`Failed to get weather for ${city}: ${error.message}`);
                return null;
            })
        );
        
        const results = await Promise.all(promises);
        return results.filter((result): result is WeatherData => result !== null);
    }

    // Универсальные методы с выбором провайдера
    async getWeatherByCityUniversal(city: string, country: string = 'RU', provider: 'weatherapi' | 'openweather' = 'openweather'): Promise<WeatherData> {
        if (provider === 'weatherapi') {
            return this.getWeatherByCity(city, country);
        } else {
            return this.getWeatherByCityOpenWeather(city, country);
        }
    }

    async getWeatherByCoordsUniversal(coords: Coordinates, provider: 'weatherapi' | 'openweather' = 'openweather'): Promise<WeatherData> {
        if (provider === 'weatherapi') {
            return this.getWeatherByCoords(coords);
        } else {
            return this.getWeatherByCoordsOpenWeather(coords);
        }
    }

    // Приватные методы трансформации данных
    private transformWeatherApiData(apiData: any): WeatherData {
        const { location, current } = apiData;
        
        return {
            coord: {
                lat: location.lat,
                lon: location.lon
            },
            weather: [{
                id: current.condition.code,
                main: current.condition.text,
                description: current.condition.text,
                icon: current.condition.icon
            }],
            base: "stations",
            main: {
                temp: current.temp_c,
                feels_like: current.feelslike_c,
                temp_min: current.temp_c - 2,
                temp_max: current.temp_c + 2,
                pressure: current.pressure_mb,
                humidity: current.humidity
            },
            visibility: current.vis_km * 1000,
            wind: {
                speed: current.wind_kph / 3.6,
                deg: current.wind_degree
            },
            clouds: {
                all: current.cloud
            },
            dt: current.last_updated_epoch,
            sys: {
                country: location.country,
                sunrise: 0,
                sunset: 0
            },
            timezone: location.tz_id,
            id: location.id || 0,
            name: location.name,
            cod: 200
        };
    }
}