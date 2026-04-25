import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import Navbar from '../components/Navbar';
import { FaUserGraduate, FaChevronRight, FaIdCard, FaEnvelope } from 'react-icons/fa';

const Dashboard = () => {
  const [dosenInfo, setDosenInfo] = useState(null);
  const [mahasiswaGroups, setMahasiswaGroups] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDosenPA = async () => {
      try {
        const response = await api.get('/dosen/pa-saya');
        const data = response.data.data;
        setDosenInfo({
          nip: data.nip,
          nama: data.nama,
          email: data.email
        });

        // Group students by angkatan
        const groups = {};
        data.info_mahasiswa_pa.daftar_mahasiswa.forEach(mhs => {
          if (!groups[mhs.angkatan]) {
            groups[mhs.angkatan] = [];
          }
          groups[mhs.angkatan].push(mhs);
        });

        // Sort descending by angkatan
        const sortedGroups = Object.keys(groups).sort((a, b) => b - a).reduce(
          (obj, key) => { 
            obj[key] = groups[key]; 
            return obj;
          }, 
          {}
        );

        setMahasiswaGroups(sortedGroups);
      } catch (err) {
        console.error('Error fetching pa-saya:', err);
        setError('Gagal mengambil data mahasiswa bimbingan.');
      } finally {
        setLoading(false);
      }
    };

    fetchDosenPA();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-5">
      <Navbar user={dosenInfo} />
      
      <div className="container mt-4">
        {error && <div className="alert alert-danger">{error}</div>}
        
        {dosenInfo && (
          <div className="glass-card p-4 mb-5 fade-in">
            <h4 className="fw-bold mb-3 border-bottom pb-2">Informasi Pembimbing Akademik</h4>
            <div className="row">
              <div className="col-md-6 mb-2">
                <div className="d-flex align-items-center">
                  <FaIdCard className="text-primary me-2" />
                  <strong>NIP:</strong> <span className="ms-2">{dosenInfo.nip}</span>
                </div>
              </div>
              <div className="col-md-6 mb-2">
                <div className="d-flex align-items-center">
                  <FaEnvelope className="text-primary me-2" />
                  <strong>Email:</strong> <span className="ms-2">{dosenInfo.email}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <h3 className="fw-bold mb-4 d-flex align-items-center fade-in" style={{animationDelay: '0.1s'}}>
          <FaUserGraduate className="me-2 text-primary" /> Daftar Mahasiswa Bimbingan
        </h3>

        {Object.keys(mahasiswaGroups).length === 0 ? (
          <div className="alert alert-info">Belum ada mahasiswa bimbingan.</div>
        ) : (
          <div className="accordion fade-in" id="accordionAngkatan" style={{animationDelay: '0.2s'}}>
            {Object.entries(mahasiswaGroups).map(([angkatan, mhsList], index) => (
              <div className="accordion-item mb-3 border-0 glass-card overflow-hidden" key={angkatan}>
                <h2 className="accordion-header" id={`heading${angkatan}`}>
                  <button 
                    className={`accordion-button ${index !== 0 ? 'collapsed' : ''} bg-transparent fw-bold fs-5`} 
                    type="button" 
                    data-bs-toggle="collapse" 
                    data-bs-target={`#collapse${angkatan}`} 
                    aria-expanded={index === 0 ? "true" : "false"} 
                    aria-controls={`collapse${angkatan}`}
                  >
                    Angkatan {angkatan} <span className="badge bg-primary ms-3 rounded-pill">{mhsList.length}</span>
                  </button>
                </h2>
                <div 
                  id={`collapse${angkatan}`} 
                  className={`accordion-collapse collapse ${index === 0 ? 'show' : ''}`} 
                  aria-labelledby={`heading${angkatan}`} 
                  data-bs-parent="#accordionAngkatan"
                >
                  <div className="accordion-body p-0">
                    <div className="table-responsive">
                      <table className="table table-custom mb-0 table-hover">
                        <thead>
                          <tr>
                            <th width="15%">NIM</th>
                            <th width="35%">Nama</th>
                            <th width="15%">Semester</th>
                            <th width="25%">Progres Setoran</th>
                            <th width="10%">Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {mhsList.map(mhs => (
                            <tr key={mhs.nim} onClick={() => navigate(`/mahasiswa/${mhs.nim}`)} style={{cursor: 'pointer'}} className="hover-lift">
                              <td className="fw-medium">{mhs.nim}</td>
                              <td>{mhs.nama}</td>
                              <td>{mhs.semester}</td>
                              <td>
                                <div className="d-flex align-items-center">
                                  <div className="progress w-100 me-2" style={{height: '8px'}}>
                                    <div 
                                      className="progress-bar bg-success" 
                                      role="progressbar" 
                                      style={{width: `${mhs.info_setoran.persentase_progres_setor}%`}} 
                                      aria-valuenow={mhs.info_setoran.persentase_progres_setor} 
                                      aria-valuemin="0" 
                                      aria-valuemax="100"
                                    ></div>
                                  </div>
                                  <small className="text-muted fw-bold">{mhs.info_setoran.persentase_progres_setor}%</small>
                                </div>
                                <small className="text-muted" style={{fontSize: '0.75rem'}}>
                                  {mhs.info_setoran.total_sudah_setor} dari {mhs.info_setoran.total_wajib_setor} disetor
                                </small>
                              </td>
                              <td className="text-center">
                                <button className="btn btn-sm btn-outline-primary rounded-circle">
                                  <FaChevronRight />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
