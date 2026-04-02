import { useState, useEffect } from 'react';
import api from '../services/api';

const BankDashboard = () => {
  const [fpos, setFpos] = useState([]);
  const [selectedFpo, setSelectedFpo] = useState(null);
  const [creditProfile, setCreditProfile] = useState(null);
  const [loanApplications, setLoanApplications] = useState([]);
  const [fpoLoans, setFpoLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [fposRes, loansRes] = await Promise.all([
        api.get('/fpo/all'),
        api.get('/loans/applications'),
      ]);

      setFpos(fposRes.data);
      setLoanApplications(loansRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewCreditProfile = async (fpoId) => {
    try {
      const [profileRes, loansRes] = await Promise.all([
        api.get(`/fpo/credit-profile/${fpoId}`),
        api.get(`/loans/fpo/${fpoId}`),
      ]);

      setCreditProfile(profileRes.data);
      setFpoLoans(loansRes.data);
      setSelectedFpo(fpoId);
    } catch (error) {
      console.error('Error fetching credit profile:', error);
    }
  };

  const handleLoanStatusUpdate = async (loanId, status) => {
    try {
      await api.patch(`/loans/${loanId}/status`, { status });
      alert(`Loan ${status} successfully!`);
      fetchData();
      if (selectedFpo) {
        handleViewCreditProfile(selectedFpo);
      }
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to update loan status');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Bank Officer Dashboard</h1>

        {/* FPOs List */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">FPOs</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fpos.map((fpo) => (
              <div
                key={fpo.id}
                className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handleViewCreditProfile(fpo.id)}
              >
                <h4 className="font-semibold text-lg">{fpo.name}</h4>
                <p className="text-sm text-gray-600">Location: {fpo.location}</p>
                <p className="text-sm text-gray-600">Registration: {fpo.registration_number}</p>
                <button
                  className="mt-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleViewCreditProfile(fpo.id);
                  }}
                >
                  View Credit Profile →
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Credit Profile */}
        {creditProfile && (
          <div className="mb-6 p-4 border rounded-lg bg-gray-50">
            <h3 className="text-lg font-semibold mb-3">
              Credit Profile - {creditProfile.fpo.name}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="bg-white p-3 rounded">
                <p className="text-sm text-gray-600">Total Income (Verified)</p>
                <p className="text-xl font-bold text-green-600">
                  ₹{creditProfile.creditProfile.totalIncome.toFixed(2)}
                </p>
              </div>
              <div className="bg-white p-3 rounded">
                <p className="text-sm text-gray-600">Active Farmers</p>
                <p className="text-xl font-bold text-blue-600">
                  {creditProfile.creditProfile.activeFarmers}
                </p>
              </div>
              <div className="bg-white p-3 rounded">
                <p className="text-sm text-gray-600">Total Submissions</p>
                <p className="text-xl font-bold text-purple-600">
                  {creditProfile.creditProfile.totalSubmissions}
                </p>
              </div>
            </div>
            <div className="text-sm text-gray-600 mb-4">
              <p>First Submission: {new Date(creditProfile.creditProfile.firstSubmission).toLocaleDateString()}</p>
              <p>Last Submission: {new Date(creditProfile.creditProfile.lastSubmission).toLocaleDateString()}</p>
            </div>

            {/* FPO Loans */}
            <div className="mt-4">
              <h4 className="font-semibold mb-2">Loan History</h4>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Farmer</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {fpoLoans.map((loan) => (
                      <tr key={loan.id}>
                        <td className="px-4 py-2 text-sm text-gray-900">{loan.farmer_name}</td>
                        <td className="px-4 py-2 text-sm text-gray-900">₹{loan.amount}</td>
                        <td className="px-4 py-2">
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
                        <td className="px-4 py-2 text-sm text-gray-900">
                          {new Date(loan.application_date).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Pending Loan Applications */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Pending Loan Applications</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Farmer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">FPO</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Interest</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tenure</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loanApplications.map((loan) => (
                  <tr key={loan.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {loan.farmer_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{loan.fpo_name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹{loan.amount}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{loan.interest_rate}%</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{loan.tenure_months} months</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(loan.application_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleLoanStatusUpdate(loan.id, 'approved')}
                        className="text-green-600 hover:text-green-900 mr-3"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleLoanStatusUpdate(loan.id, 'rejected')}
                        className="text-red-600 hover:text-red-900"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
                {loanApplications.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-6 py-4 text-center text-sm text-gray-500">
                      No pending loan applications
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BankDashboard;

