import { useEffect, useState } from 'react';
import Alert from '../../components/Alert.jsx';
import LoadingButton from '../../components/LoadingButton.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import api from '../../api/axios.js';

const CATEGORIES = ['Base', 'Sauce', 'Cheese', 'Veggies', 'Meat'];
const EMPTY_FORM = { itemName: '', category: 'Base', quantity: 0, threshold: 0 };

const InventoryManagement = () => {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadInventory = async () => {
    try {
      const { data } = await api.get('/inventory');
      setItems(data.inventory);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load inventory');
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    const payload = {
      ...form,
      quantity: Number(form.quantity),
      threshold: Number(form.threshold),
    };

    try {
      if (editingId) {
        await api.put(`/inventory/${editingId}`, payload);
      } else {
        await api.post('/inventory', payload);
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadInventory();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save inventory item');
    } finally {
      setLoading(false);
    }
  };

  const editItem = (item) => {
    setEditingId(item._id);
    setForm({
      itemName: item.itemName,
      category: item.category,
      quantity: item.quantity,
      threshold: item.threshold,
    });
  };

  const deleteItem = async (id) => {
    try {
      await api.delete(`/inventory/${id}`);
      await loadInventory();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete inventory item');
    }
  };

  return (
    <div>
      <PageHeader title="Inventory Management" subtitle="Keep ingredient names aligned with the pizza builder options." />
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <form className="panel h-fit space-y-4 p-5" onSubmit={handleSubmit}>
          <Alert type="error">{error}</Alert>
          <div>
            <label htmlFor="itemName">Item Name</label>
            <input id="itemName" value={form.itemName} onChange={(e) => setForm({ ...form, itemName: e.target.value })} required />
          </div>
          <div>
            <label htmlFor="category">Category</label>
            <select id="category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="quantity">Quantity</label>
              <input id="quantity" type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            </div>
            <div>
              <label htmlFor="threshold">Threshold</label>
              <input id="threshold" type="number" min="0" value={form.threshold} onChange={(e) => setForm({ ...form, threshold: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-2">
            <LoadingButton loading={loading} type="submit">{editingId ? 'Update' : 'Create'}</LoadingButton>
            {editingId && (
              <button className="btn-secondary" type="button" onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-stone-200 text-sm">
              <thead className="bg-stone-50 text-left">
                <tr>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Quantity</th>
                  <th className="px-4 py-3">Threshold</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {items.map((item) => (
                  <tr key={item._id}>
                    <td className="px-4 py-3 font-medium">{item.itemName}</td>
                    <td className="px-4 py-3">{item.category}</td>
                    <td className="px-4 py-3">{item.quantity}</td>
                    <td className="px-4 py-3">{item.threshold}</td>
                    <td className="space-x-2 px-4 py-3">
                      <button className="btn-secondary" onClick={() => editItem(item)}>Edit</button>
                      <button className="btn-secondary" onClick={() => deleteItem(item._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryManagement;
