import { createClient } from 'webdav';

const client = createClient(
    'https://webdav.yandex.ru',
    {
        username: 'yaravaz@yandex.ru',
        password: 'xabkzemghstdbxoy'
    }
);

async function testConnection() {
    try {
        console.log('Testing connection...');
        const exists = await client.exists('/');
        console.log('Connection successful! Root exists:', exists);
    } catch (err) {
        console.error('Connection failed:', err);
    }
}

testConnection();