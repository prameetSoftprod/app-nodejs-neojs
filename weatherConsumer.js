const { Kafka } = require('kafkajs');

const kafka = new Kafka({ clientId: 'weather-data', brokers: ['localhost:9092'] });
const consumer = kafka.consumer({ groupId: 'weather-group' });

const runConsumer = async () => {
  await consumer.connect();
  await consumer.subscribe({ topic: 'weather-data', fromBeginning: true });

  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      console.log(`Received message: ${message.value.toString()}`);
    },
  });
};

runConsumer();
