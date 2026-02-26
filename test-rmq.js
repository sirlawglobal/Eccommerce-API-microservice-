const amqp = require('amqplib');

async function test() {
    const url = 'amqp://guest:guest@localhost:5672';
    try {
        console.log('Connecting to RabbitMQ at', url);
        const connection = await amqp.connect(url);
        console.log('Connected!');
        const channel = await connection.createChannel();
        const queue = 'test_debug_queue';
        await channel.assertQueue(queue, { durable: true });
        console.log('Queue asserted:', queue);
        await connection.close();
        console.log('Done.');
    } catch (err) {
        console.error('FAILED TO CONNECT:', err.message);
    }
}

test();
