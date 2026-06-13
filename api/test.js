const axios = require('axios');

async function runTests() {
  const api = axios.create({ baseURL: 'http://localhost:3333' });
  let token = '';
  let clinicId = '';

  try {
    // 1. Criar User/Signup ou logar
    const email = 'test_admin_' + Date.now() + '@esthify.com';
    await api.post('/auth/signup', { name: 'Admin Test', email, password: 'password123' });
    
    const loginRes = await api.post('/auth/login', { email, password: 'password123' });
    token = loginRes.data.token;
    console.log('Login OK');

    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    // 2. Criar Clinic
    const clinicRes = await api.post('/clinics', {
      name: 'Test Clinic',
      slug: 'test-clinic-' + Date.now(),
      email: email,
    });
    clinicId = clinicRes.data.clinicId;
    console.log('Clinic Created OK:', clinicId);

    // 3. Settings Get/Update
    const settingsRes = await api.get(`/clinics/${clinicId}/settings`);
    console.log('Settings Get OK, returned clinic:', settingsRes.data.clinic ? 'Yes' : 'No');
    
    const updateRes = await api.patch(`/clinics/${clinicId}`, {
      address: 'Rua Teste',
      phone: '' // Should handle empty string without error since I fixed the backend!
    });
    console.log('Clinic Update with empty phone OK');

    // 4. Create Service
    const serviceRes = await api.post('/services', {
      name: 'Laser Test',
      price: 150.0,
      durationMinutes: 60,
      clinicId: clinicId
    });
    console.log('Service Created OK:', serviceRes.data.serviceId);

    // 5. Create Team Member
    const teamRes = await api.post('/memberships', {
      name: 'Dr. John',
      email: 'dr.john_' + Date.now() + '@esthify.com',
      password: 'password123',
      role: 'PROFESSIONAL',
      clinicId: clinicId
    });
    console.log('Team Member Created OK:', teamRes.data.userId);

    console.log('ALL TESTS PASSED!');

  } catch (err) {
    console.error('TEST FAILED:', err.response ? err.response.data : err.message);
  }
}

runTests();
