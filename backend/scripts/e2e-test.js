const axios = require('axios');

const api = axios.create({ baseURL: 'http://localhost:5000/api', timeout: 20000 });

(async () => {
  try {
    console.log('=== REGISTER (idempotent) ===');
    try {
      const regRes = await api.post('/auth/register', { name: 'Test', email: 't@e.com', password: 'pass' });
      console.log(JSON.stringify(regRes.data, null, 2));
    } catch (e) {
      if (e.response) console.log('Register response:', e.response.status, e.response.data);
      else console.log('Register error', e.message);
    }

    console.log('=== LOGIN ===');
    const loginRes = await api.post('/auth/login', { email: 't@e.com', password: 'pass' });
    console.log(JSON.stringify(loginRes.data, null, 2));

    console.log('\n=== CREATE PRODUCT ===');
    const createRes = await api.post('/products', {
      name: 'Test Product From E2E',
      description: 'Automated test product',
      price: 9.99,
      stock: 5
    });
    console.log(JSON.stringify(createRes.data, null, 2));

    console.log('\n=== LIST PRODUCTS ===');
    const listRes = await api.get('/products');
    console.log(JSON.stringify(listRes.data, null, 2));
  } catch (err) {
    if (err.response) {
      console.error('HTTP', err.response.status, err.response.data);
    } else {
      console.error(err.message);
    }
    process.exit(1);
  }
})();
