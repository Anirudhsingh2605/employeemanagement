const { ExitProcess, Employee } = require('./models');

async function test() {
  try {
    const processes = await ExitProcess.findAll({
      include: [{ model: Employee, attributes: ['first_name', 'last_name', 'emp_id'] }],
      order: [['createdAt', 'DESC']]
    });
    console.log(processes);
  } catch (err) {
    console.error('FAILED TO QUERY:', err);
  }
}
test();
