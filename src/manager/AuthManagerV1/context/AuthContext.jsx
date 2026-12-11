import { createContext, useContext, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { login as apiLogin, register as apiRegister } from '../../../api/usersApi';
import { useSession } from '../../../hooks/useSession';
import { homeFor } from '../../../utils/roles';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [status, setStatus] = useState({ busy: false, error: '' });
  const { startSession } = useSession();
  const navigate = useNavigate();
  const location = useLocation();

  const finish = async (user, welcome) => {
    const warnings = await startSession(user);
    const from = location.state?.from;
    const target = from && user.role === 'user' && !from.startsWith('/admin') ? from : homeFor(user.role);
    navigate(target, {
      replace: true,
      state: { notice: warnings.length ? { severity: 'warning', message: warnings.join(' ') } : { severity: 'success', message: welcome } },
    });
  };

  const run = async (fn) => {
    setStatus({ busy: true, error: '' });
    try {
      await fn();
    } catch (err) {
      setStatus({ busy: false, error: err.status ? 'The server is not responding. Is json-server running?' : err.message });
      return;
    }
    setStatus({ busy: false, error: '' });
  };

  const login = (email, password) => run(async () => {
    const user = await apiLogin(email, password);
    await finish(user, `Welcome back, ${user.name}!`);
  });

  const register = (form) => run(async () => {
    const user = await apiRegister(form);
    await finish(user, `Welcome to GameShelf, ${user.name}!`);
  });

  return (
    <AuthContext.Provider value={{ status, login, register, clearError: () => setStatus((s) => ({ ...s, error: '' })) }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
