import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const FarmerDashboard = () => {
  const [balance, setBalance] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loans, setLoans] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cashoutAmount, setCashoutAmount] = useState('');
  const [wasteForm, setWasteForm] = useState({
    wasteType: '',
    quantityTonnes: '',
    submissionDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [balanceRes, submissionsRes, loansRes, transactionsRes] = await Promise.all([
        api.get('/tokens/balance'),
        api.get('/waste/my-submissions'),
        api.get('/loans/my-loans'),
        api.get('/tokens/transactions'),
      ]);

      setBalance(balanceRes.data);
      setSubmissions(submissionsRes.data);
      setLoans(loansRes.data);
      setTransactions(transactionsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleWasteSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/waste/submit', wasteForm);
      alert('Waste submitted successfully!');
      setWasteForm({
        wasteType: '',
        quantityTonnes: '',
        submissionDate: new Date().toISOString().split('T')[0],
      });
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to submit waste');
    }
  };

  const handleCashout = async () => {
    if (!cashoutAmount || cashoutAmount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    try {
      await api.post('/tokens/cashout', { amount: parseFloat(cashoutAmount) });
      alert('Cash out successful!');
      setCashoutAmount('');
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to cash out');
    }
  };

  const handleLoanApply = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const loanData = {
      amount: parseFloat(formData.get('amount')),
      interestRate: parseFloat(formData.get('interestRate')),
      tenureMonths: parseInt(formData.get('tenureMonths')),
    };

    try {
      await api.post('/loans/apply', loanData);
      alert('Loan application submitted!');
      e.target.reset();
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to apply for loan');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  const wasteChartData = submissions.reduce((acc, sub) => {
    const existing = acc.find((item) => item.type === sub.waste_type);
    if (existing) {
      existing.quantity += parseFloat(sub.quantity_tonnes);
    } else {
      acc.push({ type: sub.waste_type, quantity: parseFloat(sub.quantity_tonnes) });
    }
    return acc;
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Farmer Dashboard</h1>
        
        {/* Token Balance Card */}
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white mb-6">
          <h2 className="text-lg font-semibold mb-2">Token Balance</h2>
          <p className="text-3xl font-bold">
  ₹{Number(balance?.balance ?? 0).toFixed(2)}
</p>

<p className="text-sm mt-2">
  Total Earned: ₹{Number(balance?.total_earned ?? 0).toFixed(2)}
</p>

          <div className="mt-4 flex gap-2">
            <input
              type="number"
              placeholder="Amount"
              value={cashoutAmount}
              onChange={(e) => setCashoutAmount(e.target.value)}
              className="px-3 py-2 rounded text-gray-900 w-32"
            />
            <button
              onClick={handleCashout}
              className="bg-white text-green-600 px-4 py-2 rounded font-semibold hover:bg-gray-100"
            >
              Cash Out
            </button>
            <Link
              to="/marketplace"
              className="bg-white text-green-600 px-4 py-2 rounded font-semibold hover:bg-gray-100"
            >
              Visit Marketplace
            </Link>
          </div>
        </div>

        {/* Waste Submission Form */}
        <div className="mb-6 p-4 border rounded-lg">
          <h3 className="text-lg font-semibold mb-3">Submit Waste</h3>
          <form onSubmit={handleWasteSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Waste Type</label>
              <select
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                value={wasteForm.wasteType}
                onChange={(e) => setWasteForm({ ...wasteForm, wasteType: e.target.value })}
              >
                <option value="">Select type</option>
                <option value="Rice Straw">Rice Straw</option>
                <option value="Wheat Straw">Wheat Straw</option>
                <option value="Sugarcane Bagasse">Sugarcane Bagasse</option>
                <option value="Corn Stalks">Corn Stalks</option>
                <option value="Cotton Stalks">Cotton Stalks</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Quantity (Tonnes)</label>
              <input
                type="number"
                step="0.01"
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                value={wasteForm.quantityTonnes}
                onChange={(e) => setWasteForm({ ...wasteForm, quantityTonnes: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Date</label>
              <input
                type="date"
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                value={wasteForm.submissionDate}
                onChange={(e) => setWasteForm({ ...wasteForm, submissionDate: e.target.value })}
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                Submit Waste
              </button>
            </div>
          </form>
        </div>

        {/* Charts */}
        {wasteChartData.length > 0 && (
          <div className="mb-6 p-4 border rounded-lg">
            <h3 className="text-lg font-semibold mb-3">Waste Submission by Type</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={wasteChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="quantity" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Waste Submissions Table */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">Recent Waste Submissions</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Token Value</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {submissions.slice(0, 5).map((sub) => (
                  <tr key={sub.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(sub.submission_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{sub.waste_type}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{sub.quantity_tonnes} tonnes</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-semibold">
                      ₹{parseFloat(sub.token_value).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        {sub.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Loan Application */}
        <div className="mb-6 p-4 border rounded-lg">
          <h3 className="text-lg font-semibold mb-3">Apply for Loan</h3>
          <form onSubmit={handleLoanApply} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Amount (₹)</label>
              <input
                type="number"
                name="amount"
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Interest Rate (%)</label>
              <input
                type="number"
                step="0.1"
                name="interestRate"
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Tenure (Months)</label>
              <input
                type="number"
                name="tenureMonths"
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Apply
              </button>
            </div>
          </form>
        </div>

        {/* Loans Table */}
        <div>
          <h3 className="text-lg font-semibold mb-3">My Loans</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Interest</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tenure</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loans.map((loan) => (
                  <tr key={loan.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹{loan.amount}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{loan.interest_rate}%</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{loan.tenure_months} months</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          loan.status === 'approved'
                            ? 'bg-green-100 text-green-800'
                            : loan.status === 'rejected'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {loan.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(loan.application_date).toLocaleDateString()}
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

export default FarmerDashboard;

