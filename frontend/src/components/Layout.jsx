import { Link, useNavigate } from 'react-router-dom';
import { clearAuth } from '../utils/auth';

const Layout = ({ children, user, setUser }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAuth();
    setUser(null);
    navigate('/login');
  };

  const getNavLinks = () => {
    if (!user) return [];

    switch (user.role) {
      case 'farmer':
        return [
          { path: '/farmer', label: 'Dashboard' },
          { path: '/marketplace', label: 'Marketplace' },
        ];
      case 'fpo_admin':
        return [{ path: '/fpo', label: 'Dashboard' }];
      case 'bank_officer':
        return [{ path: '/bank', label: 'Dashboard' }];
      case 'platform_admin':
        return [{ path: '/admin', label: 'Dashboard' }];
      default:
        return [];
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-green-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <Link to="/" className="text-xl font-bold">
                  KisanKredit
                </Link>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                {getNavLinks().map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className="inline-flex items-center px-1 pt-1 text-sm font-medium hover:text-green-200"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex items-center">
              <span className="text-sm mr-4">{user?.name}</span>
              <button
                onClick={handleLogout}
                className="bg-green-700 hover:bg-green-800 px-4 py-2 rounded text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;

