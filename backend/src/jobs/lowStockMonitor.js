const cron = require('node-cron');
const Inventory = require('../models/Inventory');
const sendEmail = require('../utils/sendEmail');

const buildLowStockEmail = (items) => {
  const textRows = items
    .map(
      (item) =>
        `Item Name: ${item.itemName}\nCurrent Quantity: ${item.quantity}\nThreshold: ${item.threshold}`
    )
    .join('\n\n');

  const tableRows = items
    .map(
      (item) => `
        <tr>
          <td>${item.itemName}</td>
          <td>${item.quantity}</td>
          <td>${item.threshold}</td>
        </tr>
      `
    )
    .join('');

  return {
    text: `The following inventory items are below threshold:\n\n${textRows}`,
    html: `
      <p>The following inventory items are below threshold:</p>
      <table border="1" cellpadding="8" cellspacing="0">
        <thead>
          <tr>
            <th>Item Name</th>
            <th>Current Quantity</th>
            <th>Threshold</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
    `,
  };
};

const checkLowStock = async () => {
  const adminEmail = process.env.ADMIN_EMAIL;

  if (!adminEmail) {
    console.warn('ADMIN_EMAIL is not defined. Skipping low stock email check.');
    return;
  }

  const lowStockItems = await Inventory.find({
    $expr: { $lt: ['$quantity', '$threshold'] },
  }).sort({ category: 1, itemName: 1 });

  if (lowStockItems.length === 0) {
    return;
  }

  const email = buildLowStockEmail(lowStockItems);

  await sendEmail({
    to: adminEmail,
    subject: 'Low stock inventory alert',
    text: email.text,
    html: email.html,
  });

  console.log(`Low stock alert sent for ${lowStockItems.length} item(s).`);
};

const startLowStockMonitor = () => {
  cron.schedule('0 * * * *', async () => {
    try {
      await checkLowStock();
    } catch (error) {
      console.error(`Low stock monitor failed: ${error.message}`);
    }
  });

  console.log('Low stock monitor scheduled to run every hour.');
};

module.exports = {
  checkLowStock,
  startLowStockMonitor,
};
