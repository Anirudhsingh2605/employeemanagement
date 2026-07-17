const { Employee } = require('./models');

const syncDb = async () => {
  try {
    await Employee.sync({ force: true });
    console.log('Employee table synced');
  } catch (err) {
    console.error('Error syncing:', err);
  }
};
syncDb();
