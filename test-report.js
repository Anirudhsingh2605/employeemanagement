const { getDashboardMetrics } = require('./controllers/reportController');

const req = {};
const res = {
  status: (code) => ({
    json: (data) => console.log(`Status: ${code}`, JSON.stringify(data, null, 2))
  })
};

getDashboardMetrics(req, res).catch(console.error);
