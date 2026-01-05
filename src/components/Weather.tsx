import { useQuery } from "@tanstack/react-query";

interface WeatherData {
  temperature: number;
  condition: string;
  high: number;
  low: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  uvIndex: number;
  sunrise: string;
  sunset: string;
  precipitation: number;
}

const fetchWeather = async (): Promise<WeatherData> => {
  // Using Open-Meteo API (no API key required)
  // West Oakland, CA coordinates
  const lat = import.meta.env.LAT;
  const lon = import.meta.env.LON;

  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,apparent_temperature,relative_humidity_2m,wind_speed_10m,precipitation&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum&temperature_unit=celsius&wind_speed_unit=mph&timezone=America/Los_Angeles`,
  );

  if (!response.ok) {
    throw new Error("Failed to fetch weather");
  }

  const data = await response.json();

  // Weather code mapping - comprehensive WMO codes
  const weatherCodes: { [key: number]: string } = {
    0: "Clear",
    1: "Mostly Clear",
    2: "Partly Cloudy",
    3: "Cloudy",
    45: "Foggy",
    48: "Rime Fog",
    51: "Light Drizzle",
    53: "Drizzle",
    55: "Heavy Drizzle",
    56: "Light Freezing Drizzle",
    57: "Freezing Drizzle",
    61: "Light Rain",
    63: "Rain",
    65: "Heavy Rain",
    66: "Light Freezing Rain",
    67: "Freezing Rain",
    71: "Light Snow",
    73: "Snow",
    75: "Heavy Snow",
    77: "Snow Grains",
    80: "Light Showers",
    81: "Showers",
    82: "Heavy Showers",
    85: "Light Snow Showers",
    86: "Snow Showers",
    95: "Thunderstorm",
    96: "Thunderstorm with Hail",
    99: "Severe Thunderstorm",
  };

  return {
    temperature: Math.round(data.current.temperature_2m),
    condition: weatherCodes[data.current.weather_code] || "Unknown",
    high: Math.round(data.daily.temperature_2m_max[0]),
    low: Math.round(data.daily.temperature_2m_min[0]),
    feelsLike: Math.round(data.current.apparent_temperature),
    humidity: data.current.relative_humidity_2m,
    windSpeed: Math.round(data.current.wind_speed_10m),
    uvIndex: Math.round(data.daily.uv_index_max[0]),
    sunrise: data.daily.sunrise[0],
    sunset: data.daily.sunset[0],
    precipitation: data.daily.precipitation_sum[0] || 0,
  };
};

interface Theme {
  bgColor: string;
  fgColor: string;
  widgetBg: string;
  mutedColor: string;
}

export function Weather({ theme }: { theme: Theme }) {
  const {
    data: weather,
    isLoading,
    isError,
    dataUpdatedAt,
  } = useQuery({
    queryKey: ["weather"],
    queryFn: fetchWeather,
    refetchInterval: 1000 * 60 * 5, // Refetch every 5 minutes
    refetchIntervalInBackground: true,
  });

  // Only show loading on initial load, not on background refetches
  const showLoading = isLoading && !dataUpdatedAt;

  if (showLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <span className="text-sm">Loading...</span>
      </div>
    );
  }

  if (isError || !weather) {
    return (
      <div className="flex items-center justify-center h-full">
        <span className="text-sm">Weather unavailable</span>
      </div>
    );
  }

  // Check if sun has risen
  const now = new Date();
  const sunrise = new Date(weather.sunrise);
  //const _sunset = new Date(weather.sunset);
  const showSunset = now > sunrise;

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date
      .toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
      .toLowerCase();
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="mb-3">
        <h3
          className="text-sm font-semibold uppercase tracking-wider transition-colors duration-1000"
          style={{ color: theme.mutedColor }}
        >
          West Oakland, CA
        </h3>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col justify-center">
        {/* Temperature and condition */}
        <div className="flex items-start gap-4 mb-4">
          <div>
            <div
              className="text-5xl font-bold leading-none tabular-nums transition-colors duration-1000"
              style={{ color: theme.fgColor }}
            >
              {weather.temperature}°
            </div>
            <div
              className="text-xs mt-1 transition-colors duration-1000"
              style={{ color: theme.mutedColor }}
            >
              {weather.high}° / {weather.low}°
            </div>
          </div>
          <div className="flex-1 pt-1">
            <div
              className="text-lg font-semibold transition-colors duration-1000"
              style={{ color: theme.fgColor }}
            >
              {weather.condition}
            </div>
            <div
              className="text-xs transition-colors duration-1000"
              style={{ color: theme.mutedColor }}
            >
              Feels like {weather.feelsLike}°
            </div>
          </div>
        </div>

        {/* Stats - minimal grid */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <div className="flex justify-between">
            <span
              className="transition-colors duration-1000"
              style={{ color: theme.mutedColor }}
            >
              Wind
            </span>
            <span
              className="font-semibold transition-colors duration-1000"
              style={{ color: theme.fgColor }}
            >
              {weather.windSpeed} mph
            </span>
          </div>
          <div className="flex justify-between">
            <span
              className="transition-colors duration-1000"
              style={{ color: theme.mutedColor }}
            >
              Humidity
            </span>
            <span
              className="font-semibold transition-colors duration-1000"
              style={{ color: theme.fgColor }}
            >
              {weather.humidity}%
            </span>
          </div>
          <div className="flex justify-between">
            <span
              className="transition-colors duration-1000"
              style={{ color: theme.mutedColor }}
            >
              UV
            </span>
            <span
              className={`font-semibold ${
                weather.uvIndex <= 2
                  ? "text-green-500"
                  : weather.uvIndex <= 5
                    ? "text-yellow-500"
                    : weather.uvIndex <= 7
                      ? "text-orange-500"
                      : "text-red-500"
              }`}
            >
              {weather.uvIndex}
            </span>
          </div>
          <div className="flex justify-between">
            <span
              className="transition-colors duration-1000"
              style={{ color: theme.mutedColor }}
            >
              {showSunset ? "Sunset" : "Sunrise"}
            </span>
            <span
              className="font-semibold transition-colors duration-1000"
              style={{ color: theme.fgColor }}
            >
              {formatTime(showSunset ? weather.sunset : weather.sunrise)}
            </span>
          </div>
          {weather.precipitation > 0 && (
            <div className="flex justify-between col-span-2">
              <span
                className="transition-colors duration-1000"
                style={{ color: theme.mutedColor }}
              >
                Rain
              </span>
              <span className="font-semibold text-blue-500">
                {weather.precipitation.toFixed(1)}mm
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
