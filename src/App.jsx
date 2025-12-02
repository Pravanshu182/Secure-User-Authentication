import { useState } from 'react';
import AuthForm from './components/AuthForm';
import Dashboard from './components/Dashboard';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [users, setUsers] = useState([]);

  const handleLogin = (user, token) => {
    setUserInfo({ ...user, token });
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUserInfo(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700">
      {isAuthenticated ? (
        <Dashboard userInfo={userInfo} onLogout={handleLogout} />
      ) : (
        <AuthForm 
          onLogin={handleLogin} 
          users={users} 
          setUsers={setUsers} 
        />
      )}
    </div>
  );
}

export default App;