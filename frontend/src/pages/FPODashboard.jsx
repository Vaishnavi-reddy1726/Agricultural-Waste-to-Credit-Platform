import { useState, useEffect } from 'react';
import api from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const FPODashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [farmers, setFarmers] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [dashboardRes, farmersRes, submissionsRes] = await Promise.all([
        api.get('/fpo/dashboard'),
        api.get('/farmers/fpo-farmers'),
        api.get('/waste/fpo-submissions'),
      ]);

      setDashboardData(dashboardRes.data);
      setFarmers(farmersRes.data);
      setSubmissions(submissionsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          FPO Dashboard - {dashboardData?.fpo?.name}
        </h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-gray-600">Registered Farmers</h3>
            <p className="text-2xl font-bold text-green-600">{dashboardData?.stats?.farmerCount || 0}</p>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-gray-600">Total Waste (Tonnes)</h3>
            <p className="text-2xl font-bold text-blue-600">
              {dashboardData?.stats?.totalWasteTonnes?.toFixed(2) || '0.00'}
            </p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-gray-600">Total Token Value</h3>
            <p className="text-2xl font-bold text-yellow-600">
              ₹{dashboardData?.stats?.totalTokenValue?.toFixed(2) || '0.00'}
            </p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-gray-600">Total Submissions</h3>
            <p className="text-2xl font-bold text-purple-600">{dashboardData?.stats?.totalSubmissions || 0}</p>
          </div>
        </div>

        {/* Waste by Type Chart */}
        {dashboardData?.wasteByType?.length > 0 && (
          <div className="mb-6 p-4 border rounded-lg">
            <h3 className="text-lg font-semibold mb-3">Waste Aggregation by Type</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dashboardData.wasteByType}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="waste_type" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="total_tonnes" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={dashboardData.wasteByType}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ waste_type, total_tonnes }) => `${waste_type}: ${total_tonnes.toFixed(2)}t`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="total_tonnes"
                  >
                    {dashboardData.wasteByType.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Registered Farmers Table */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">Registered Farmers</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Land Size</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Token Balance</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {farmers.map((farmer) => (
                  <tr key={farmer.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{farmer.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{farmer.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{farmer.phone}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{farmer.land_size} acres</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-semibold">
                      ₹{parseFloat(farmer.token_balance || 0).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Waste Submissions Table */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Recent Waste Submissions</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Farmer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Token Value</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {submissions.slice(0, 10).map((sub) => (
                  <tr key={sub.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(sub.submission_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {sub.farmer_name}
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
      </div>
    </div>
  );
};

export default FPODashboard;

