import { useNavigate } from 'react-router-dom';
import { FaSignOutAlt, FaUserCircle } from 'react-icons/fa';

const Navbar = ({ user }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('id_token');
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg glass-navbar sticky-top mb-4">
      <div className="container">
        <a className="navbar-brand fw-bold text-primary" href="/">
          <span className="text-dark">Setoran</span>Hafalan
        </a>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
          <div className="d-flex align-items-center">
            {user && (
              <div className="me-4 d-flex align-items-center">
                <FaUserCircle className="text-primary me-2 fs-4" />
                <span className="fw-medium text-dark">{user.nama || 'Dosen'}</span>
              </div>
            )}
            <button onClick={handleLogout} className="btn btn-outline-danger d-flex align-items-center rounded-pill px-3">
              <FaSignOutAlt className="me-2" /> Keluar
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
