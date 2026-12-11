import { AuthProvider } from './context/AuthContext';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';

export default function AuthManagerV1({ mode = 'login' }) {
  return (
    <AuthProvider key={mode}>
      {mode === 'login' ? <LoginForm /> : <RegisterForm />}
    </AuthProvider>
  );
}
