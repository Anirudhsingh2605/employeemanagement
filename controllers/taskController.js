const { Task, Employee, User, Notification } = require('../models');

// Get all tasks (for Admin)
exports.getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.findAll({
      include: [{ model: Employee, attributes: ['id', 'emp_id', 'first_name', 'last_name'] }],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching tasks' });
  }
};

// Get tasks for a specific employee
exports.getEmployeeTasks = async (req, res) => {
  try {
    const { id } = req.params; // Employee ID
    const tasks = await Task.findAll({
      where: { employee_id: id },
      include: [{ model: Employee, attributes: ['id', 'emp_id', 'first_name', 'last_name'] }],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching tasks' });
  }
};

// Create new task (Admin assigns task)
exports.createTask = async (req, res) => {
  try {
    const { title, description, status, priority, due_date, employee_id } = req.body;
    
    const task = await Task.create({
      title,
      description,
      status: status || 'todo',
      priority: priority || 'Medium',
      due_date,
      employee_id
    });

    const newTask = await Task.findByPk(task.id, {
      include: [{ model: Employee, attributes: ['id', 'emp_id', 'first_name', 'last_name'] }]
    });

    let messageText = `New Task: ${title}`;
    if (description) messageText += `\nDescription: ${description}`;
    messageText += `\nPriority: ${priority || 'Medium'}`;
    if (due_date) messageText += `\nDue Date: ${new Date(due_date).toLocaleDateString()}`;

    await Notification.create({
      employee_id,
      message: messageText,
      type: 'Task'
    });

    res.status(201).json({ message: 'Task assigned successfully', task: newTask });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error assigning task', error: error.message, stack: error.stack });
  }
};

// Update task (Status or details)
exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status, priority, due_date, employee_id, employee_notes } = req.body;
    
    const task = await Task.findByPk(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await task.update({ title, description, status, priority, due_date, employee_id, employee_notes });
    
    const updated = await Task.findByPk(id, {
      include: [{ model: Employee, attributes: ['id', 'emp_id', 'first_name', 'last_name'] }]
    });

    res.status(200).json({ message: 'Task updated successfully', task: updated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating task' });
  }
};

// Delete task
exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findByPk(id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await task.destroy();
    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting task' });
  }
};

// Upload Attachment for a task
exports.uploadAttachment = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { id } = req.params;
    const task = await Task.findByPk(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Update attachment URL
    const attachment_url = req.file.path.replace(/\\/g, '/'); // Normalize path
    await task.update({ attachment_url });

    const updatedTask = await Task.findByPk(id, {
      include: [{ model: Employee, attributes: ['id', 'emp_id', 'first_name', 'last_name'] }]
    });

    res.status(200).json({ message: 'Attachment uploaded successfully', task: updatedTask });
  } catch (error) {
    console.error('Error uploading task attachment:', error);
    res.status(500).json({ message: 'Error uploading attachment', error: error.message });
  }
};
