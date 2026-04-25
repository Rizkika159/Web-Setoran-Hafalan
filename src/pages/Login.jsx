import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { keycloakApi } from '../services/api';
import Swal from 'sweetalert2';
import { FaUserGraduate, FaLock, FaUser } from 'react-icons/fa';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      Swal.fire('Error', 'Username dan password harus diisi', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await keycloakApi.post(
        '/realms/dev/protocol/openid-connect/token',
        new URLSearchParams({
          client_id: 'setoran-mobile-dev',
          client_secret: 'aqJp3xnXKudgC7RMOshEQP7ZoVKWzoSl',
          grant_type: 'password',
          username: username,
          password: password,
          scope: 'openid profile email',
        }).toString(),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      const { access_token, refresh_token, id_token } = response.data;
      localStorage.setItem('token', access_token);
      localStorage.setItem('refresh_token', refresh_token);
      localStorage.setItem('id_token', id_token);

      navigate('/');
    } catch (error) {
      console.error(error);
      Swal.fire('Login Gagal', 'Username atau password salah, atau terjadi kesalahan server.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
      <div className="row w-100 justify-content-center">
        <div className="col-12 col-md-6 col-lg-4">
          <div className="glass-card p-5 fade-in">
            <div className="text-center mb-4">
              <FaUserGraduate className="text-primary mb-3" size={60} />
              <h2 className="fw-bold">Setoran Hafalan</h2>
              <p className="text-light">Login Dosen PA TIF</p>
            </div>
            
            <form onSubmit={handleLogin}>
              <div className="mb-3 input-group">
                <span className="input-group-text bg-white"><FaUser className="text-muted"/></span>
                <input
                  type="text"
                  className="form-control py-2"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="mb-4 input-group">
                <span className="input-group-text bg-white"><FaLock className="text-muted"/></span>
                <input
                  type="password"
                  className="form-control py-2"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
              </div>
              <button 
                type="submit" 
                className="btn btn-primary-custom w-100 py-2 d-flex justify-content-center align-items-center"
                disabled={loading}
              >
                {loading ? <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> : null}
                {loading ? 'Memproses...' : 'Masuk'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
