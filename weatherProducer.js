require('dotenv').config();
const { Kafka } = require('kafkajs');
const axios = require('axios');

const kafka = new Kafka({ clientId: 'weather-data', brokers: ['localhost:9092'] });
const producer = kafka.producer();

const API_KEY = process.env.OPENWEATHER_API_KEY; // Store API key in .env
const CITY = 'New York'; // Change location

const fetchWeatherData = async () => {
  try {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${CITY}&appid=${API_KEY}&units=metric`
    );

    const { name, main, weather } = response.data;
    return {
      city: name,
      temperature: main.temp,
      condition: weather[0].description,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error fetching weather data:', error);
    return null;
  }
};

const runProducer = async () => {
  await producer.connect();

  setInterval(async () => {
    const weatherData = await fetchWeatherData();
    if (weatherData) {
      console.log('Producing:', weatherData);
      await producer.send({
        topic: 'weather-data',
        messages: [{ value: JSON.stringify(weatherData) }],
      });
    }
  }, 10000);
};

runProducer();
