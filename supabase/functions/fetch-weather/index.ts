import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const openWeatherApiKey = Deno.env.get('OPENWEATHER_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { latitude, longitude } = await req.json();

    console.log('Fetching weather data for coordinates:', { latitude, longitude });

    // Fetch current weather
    const weatherResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${openWeatherApiKey}&units=metric`
    );

    if (!weatherResponse.ok) {
      throw new Error(`Weather API error: ${weatherResponse.statusText}`);
    }

    const weatherData = await weatherResponse.json();

    // Fetch forecast data for rain prediction
    const forecastResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${openWeatherApiKey}&units=metric`
    );

    if (!forecastResponse.ok) {
      throw new Error(`Forecast API error: ${forecastResponse.statusText}`);
    }

    const forecastData = await forecastResponse.json();

    // Calculate rain probability from forecast
    const rainProbability = forecastData.list
      .slice(0, 8) // Next 24 hours (3-hour intervals)
      .reduce((acc: number, item: any) => {
        return acc + (item.pop || 0);
      }, 0) / 8 * 100;

    // Calculate weather score for yield prediction (0-100)
    const weatherScore = calculateWeatherScore(weatherData, forecastData);

    const result = {
      current: {
        temperature: Math.round(weatherData.main.temp),
        humidity: weatherData.main.humidity,
        description: weatherData.weather[0].description,
        icon: weatherData.weather[0].icon,
        windSpeed: weatherData.wind.speed,
        pressure: weatherData.main.pressure,
        clouds: weatherData.clouds.all,
      },
      forecast: {
        rainProbability: Math.round(rainProbability),
        avgTemperature: Math.round(
          forecastData.list
            .slice(0, 8)
            .reduce((acc: number, item: any) => acc + item.main.temp, 0) / 8
        ),
      },
      yieldFactors: {
        weatherScore,
        rainfall: Math.min(100, rainProbability + 20), // Convert rain probability to rainfall adequacy
        temperature: calculateTemperatureScore(weatherData.main.temp),
        humidity: calculateHumidityScore(weatherData.main.humidity),
      }
    };

    console.log('Weather data processed successfully:', result);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in fetch-weather function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch weather data';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

function calculateWeatherScore(current: any, forecast: any): number {
  let score = 0;
  
  // Temperature score (20-30°C is optimal for most crops)
  const temp = current.main.temp;
  if (temp >= 20 && temp <= 30) {
    score += 35;
  } else if (temp >= 15 && temp <= 35) {
    score += 25;
  } else {
    score += 10;
  }
  
  // Humidity score (50-70% is optimal)
  const humidity = current.main.humidity;
  if (humidity >= 50 && humidity <= 70) {
    score += 25;
  } else if (humidity >= 40 && humidity <= 80) {
    score += 15;
  } else {
    score += 5;
  }
  
  // Rainfall score (moderate rain is good)
  const rainProb = forecast.list
    .slice(0, 8)
    .reduce((acc: number, item: any) => acc + (item.pop || 0), 0) / 8;
  if (rainProb >= 0.3 && rainProb <= 0.6) {
    score += 25;
  } else if (rainProb >= 0.2 && rainProb <= 0.7) {
    score += 15;
  } else {
    score += 5;
  }
  
  // Cloud cover (some clouds are good, full sun or full overcast is less ideal)
  const clouds = current.clouds.all;
  if (clouds >= 30 && clouds <= 70) {
    score += 15;
  } else {
    score += 10;
  }
  
  return Math.min(100, score);
}

function calculateTemperatureScore(temp: number): number {
  // Optimal temperature range: 20-30°C
  if (temp >= 20 && temp <= 30) return 95;
  if (temp >= 15 && temp <= 35) return 80;
  if (temp >= 10 && temp <= 40) return 65;
  return 50;
}

function calculateHumidityScore(humidity: number): number {
  // Optimal humidity range: 50-70%
  if (humidity >= 50 && humidity <= 70) return 95;
  if (humidity >= 40 && humidity <= 80) return 80;
  if (humidity >= 30 && humidity <= 85) return 65;
  return 50;
}
