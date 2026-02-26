let amqp;
try {
    amqp = require('amqplib');
} catch (e) {
    try {
        // Try to load from notification-service node_modules if not found in root
        const path = require('path');
        const servicePath = path.join(__dirname, 'services', 'notification-service', 'node_modules', 'amqplib');
        amqp = require(servicePath);
    } catch (e2) {
        console.error('❌ Error: amqplib not found. Please run "npm install amqplib" in the root or run this script from inside a service directory.');
        process.exit(1);
    }
}

async function publishTestEvent() {
    const RMQ_URL = 'amqp://guest:guest@localhost:5672';
    const EXCHANGE_NAME = 'auth_exchange';
    const QUEUE_NAME = 'customer.queue';
    const ROUTING_KEY = 'user_created';

    const payload = {
        email: 'akanjilawrence9999@gmail.com',
        phone: '+1234567890',
        name: 'Test Artist'
    };

    try {
        console.log('Connecting to RabbitMQ...');
        const connection = await amqp.connect(RMQ_URL);
        const channel = await connection.createChannel();

        console.log(`Ensuring exchange exists: ${EXCHANGE_NAME}`);
        await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: true });

        console.log(`Ensuring queue exists: ${QUEUE_NAME}`);
        await channel.assertQueue(QUEUE_NAME, { durable: true });

        console.log(`Binding ${QUEUE_NAME} to ${EXCHANGE_NAME} with key: ${ROUTING_KEY}`);
        await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, ROUTING_KEY);

        console.log(`Publishing message to ${EXCHANGE_NAME} with routing key: ${ROUTING_KEY}`);
        channel.publish(EXCHANGE_NAME, ROUTING_KEY, Buffer.from(JSON.stringify(payload)), {
            persistent: true
        });

        console.log('✅ Message sent successfully!');
        console.log('---');
        console.log('Next steps:');
        console.log(`1. Check notification-service logs for "Handling user_created event"`);
        console.log(`2. Check for the email in ${payload.email}`);

        setTimeout(() => {
            connection.close();
            process.exit(0);
        }, 500);
    } catch (error) {
        console.error('❌ Error testing event:', error.message);
        process.exit(1);
    }
}

publishTestEvent();
