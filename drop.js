const { sequelize } = require('./config/database');
const ExitProcess = require('./models/ExitProcess');

async function dropAndSync() {
  await ExitProcess.drop();
  await ExitProcess.sync();
  console.log('Table dropped and re-created successfully.');
}
dropAndSync();
