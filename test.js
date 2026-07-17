(async () => {
  try {
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'superadmin@ems.com', password: 'adminpassword' })
    });
    const loginData = await loginRes.json();
    const token = loginData.token;

    const taskRes = await fetch('http://localhost:5000/api/tasks', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ title: 'API Test', description: 'Test', due_date: '2026-07-20', employee_id: 1 })
    });
    const text = await taskRes.text();
    console.log("RESPONSE HTTP", taskRes.status);
    console.log(text);
  } catch (err) {
    console.error(err);
  }
})();
