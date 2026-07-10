const statusStyles = {
  'Order Received': 'bg-blue-50 text-blue-700 border-blue-200',
  'In Kitchen': 'bg-amber-50 text-amber-700 border-amber-200',
  'Sent To Delivery': 'bg-purple-50 text-purple-700 border-purple-200',
  Delivered: 'bg-green-50 text-green-700 border-green-200',
  Paid: 'bg-green-50 text-green-700 border-green-200',
  Pending: 'bg-stone-50 text-stone-700 border-stone-200',
  Failed: 'bg-red-50 text-red-700 border-red-200',
};

const StatusBadge = ({ value }) => (
  <span
    className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${
      statusStyles[value] || 'border-stone-200 bg-stone-50 text-stone-700'
    }`}
  >
    {value}
  </span>
);

export default StatusBadge;
