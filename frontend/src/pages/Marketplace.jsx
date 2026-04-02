import { useState, useEffect } from 'react';
import api from '../services/api';

const Marketplace = () => {
  const [items, setItems] = useState([]);
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [itemsRes, balanceRes] = await Promise.all([
        api.get('/marketplace/items'),
        api.get('/tokens/balance'),
      ]);

      setItems(itemsRes.data);
      setBalance(balanceRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (itemId) => {
    if (purchasing) return;

    setPurchasing(itemId);
    try {
      await api.post('/marketplace/purchase', { itemId, quantity: 1 });
      alert('Purchase successful!');
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to purchase item');
    } finally {
      setPurchasing(null);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  const itemsByCategory = items.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Input Marketplace</h1>
          <div className="bg-green-100 px-4 py-2 rounded-lg">
            <span className="text-sm text-gray-600">Balance: </span>
            <span className="text-lg font-bold text-green-600">
            ₹{Number(balance?.balance ?? 0).toFixed(2)}
            </span>
          </div>
        </div>

        {Object.entries(itemsByCategory).map(([category, categoryItems]) => (
          <div key={category} className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">{category}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {categoryItems.map((item) => (
                <div
                  key={item.id}
                  className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="h-32 bg-gray-100 rounded mb-3 flex items-center justify-center">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.name} className="h-full object-cover rounded" />
                    ) : (
                      <span className="text-gray-400 text-4xl">📦</span>
                    )}
                  </div>
                  <h3 className="font-semibold text-lg mb-1">{item.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-green-600">
                      ₹{parseFloat(item.price_tokens).toFixed(2)}
                    </span>
                    <span className="text-sm text-gray-500">Stock: {item.stock}</span>
                  </div>
                  <button
                    onClick={() => handlePurchase(item.id)}
                    disabled={
                      purchasing === item.id ||
                      !balance ||
                      balance.balance < item.price_tokens ||
                      item.stock === 0
                    }
                    className={`w-full mt-3 px-4 py-2 rounded font-medium ${
                      purchasing === item.id ||
                      !balance ||
                      balance.balance < item.price_tokens ||
                      item.stock === 0
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-green-600 text-white hover:bg-green-700'
                    }`}
                  >
                    {purchasing === item.id
                      ? 'Purchasing...'
                      : balance && balance.balance < item.price_tokens
                      ? 'Insufficient Balance'
                      : item.stock === 0
                      ? 'Out of Stock'
                      : 'Purchase'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Marketplace;

