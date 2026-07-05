const asyncHandler = require('express-async-handler');

/**
 * @desc    Get current weather + short forecast for the farmer's district (OpenWeather API)
 * @route   GET /api/weather?city=Nashik
 * @access  Private (farmer)
 * NOTE: Requires OPENWEATHER_API_KEY in .env. This is an optional advanced feature -
 *       if no key is configured, a clear message is returned instead of crashing.
 */
const getWeather = asyncHandler(async (req, res) => {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  const city = req.query.city || req.user?.location?.district;

  if (!apiKey) {
    return res.json({
      success: false,
      message: 'Weather integration is not configured. Set OPENWEATHER_API_KEY in .env to enable this feature.',
    });
  }

  if (!city) {
    res.status(400);
    throw new Error('City/district is required to fetch weather');
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
    city
  )}&units=metric&appid=${apiKey}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    res.status(response.status);
    throw new Error(data.message || 'Failed to fetch weather data');
  }

  res.json({
    success: true,
    data: {
      city: data.name,
      temperature: data.main?.temp,
      humidity: data.main?.humidity,
      condition: data.weather?.[0]?.main,
      description: data.weather?.[0]?.description,
      windSpeed: data.wind?.speed,
    },
  });
});

module.exports = { getWeather };
