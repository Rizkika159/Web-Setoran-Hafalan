import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import Navbar from '../components/Navbar';
import Swal from 'sweetalert2';
import { FaArrowLeft, FaCheck, FaTimes, FaHistory, FaBookOpen } from 'react-icons/fa';

const Detail = () => {
  const { nim } = useParams();
  const navigate = useNavigate();
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSurah, setSelectedSurah] = useState([]);
  const [activeTab, setActiveTab] = useState('setoran');

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/mahasiswa/setoran/${nim}`);
      if (response.data.response) {
        setData(response.data.data);
      } else {
        Swal.fire('Error', response.data.message || 'Data tidak ditemukan', 'error');
        navigate('/');
      }
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Gagal mengambil data setoran mahasiswa.';
      Swal.fire('Error', msg, 'error');
      if (error.response?.status === 403) navigate('/');
    } finally {
      setLoading(false);
      setSelectedSurah([]);
    }
  };

  useEffect(() => {
    fetchDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nim]);

  const handleCheckboxChange = (surah) => {
    const isSelected = selectedSurah.some(s => s.id_komponen_setoran === surah.id);
    if (isSelected) {
      setSelectedSurah(selectedSurah.filter(s => s.id_komponen_setoran !== surah.id));
    } else {
      setSelectedSurah([...selectedSurah, {
        id_komponen_setoran: surah.id,
        nama_komponen_setoran: surah.nama,
        id_setoran: surah.info_setoran?.id
      }]);
    }
  };

  const handleSimpanSetoran = async () => {
    if (selectedSurah.length === 0) return;
    
    // Check if any selected surah is already setoran
    const alreadySetor = selectedSurah.some(s => {
      const originalSurah = data.setoran.detail.find(d => d.id === s.id_komponen_setoran);
      return originalSurah && originalSurah.sudah_setor;
    });

    if (alreadySetor) {
      Swal.fire('Peringatan', 'Ada surah yang sudah divalidasi dalam pilihan Anda. Pilih hanya surah yang belum divalidasi untuk disimpan.', 'warning');
      return;
    }

    try {
      const payload = {
        data_setoran: selectedSurah.map(s => ({
          nama_komponen_setoran: s.nama_komponen_setoran,
          id_komponen_setoran: s.id_komponen_setoran
        }))
      };

      const res = await api.post(`/mahasiswa/setoran/${nim}`, payload);
      Swal.fire('Berhasil', res.data.message, 'success');
      fetchDetail();
    } catch (error) {
      const msg = error.response?.data?.message || 'Gagal menyimpan setoran.';
      Swal.fire('Gagal', msg, 'error');
    }
  };

  const handleBatalSetoran = async () => {
    if (selectedSurah.length === 0) return;

    // Check if any selected surah is NOT setoran yet
    const notSetor = selectedSurah.some(s => {
      const originalSurah = data.setoran.detail.find(d => d.id === s.id_komponen_setoran);
      return originalSurah && !originalSurah.sudah_setor;
    });

    if (notSetor) {
      Swal.fire('Peringatan', 'Ada surah yang belum divalidasi dalam pilihan Anda. Pilih hanya surah yang sudah divalidasi untuk dibatalkan.', 'warning');
      return;
    }

    try {
      // API requires id from info_setoran
      const payload = {
        data_setoran: selectedSurah.map(s => ({
          id: s.id_setoran,
          id_komponen_setoran: s.id_komponen_setoran,
          nama_komponen_setoran: s.nama_komponen_setoran
        }))
      };

      const res = await api.delete(`/mahasiswa/setoran/${nim}`, { data: payload });
      Swal.fire('Berhasil', res.data.message, 'success');
      fetchDetail();
    } catch (error) {
      const msg = error.response?.data?.message || 'Gagal membatalkan setoran.';
      Swal.fire('Gagal', msg, 'error');
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  if (!data) return null;

  const { info, setoran } = data;

  return (
    <div className="pb-5">
      <Navbar />
      
      <div className="container mt-4">
        <button onClick={() => navigate('/')} className="btn btn-outline-secondary mb-4 rounded-pill px-4 hover-lift d-flex align-items-center">
          <FaArrowLeft className="me-2" /> Kembali ke Dashboard
        </button>

        {/* Profil Card */}
        <div className="glass-card p-4 mb-4 fade-in">
          <div className="row align-items-center">
            <div className="col-md-8 border-end-md">
              <h3 className="fw-bold mb-1">{info.nama}</h3>
              <p className="text-muted mb-3 fs-5">{info.nim} - Angkatan {info.angkatan}</p>
              <div className="d-flex flex-wrap gap-3">
                <span className="badge bg-light text-dark border p-2"><i className="fas fa-envelope me-2"></i>{info.email}</span>
                <span className="badge bg-light text-dark border p-2">Semester {info.semester}</span>
              </div>
            </div>
            <div className="col-md-4 mt-3 mt-md-0 text-center">
              <div className="position-relative d-inline-block">
                <svg viewBox="0 0 36 36" className="circular-chart" style={{width: '100px', height: '100px'}}>
                  <path className="circle-bg"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none" stroke="#eee" strokeWidth="3" />
                  <path className="circle"
                    strokeDasharray={`${setoran.info_dasar.persentase_progres_setor}, 100`}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none" stroke="var(--primary-color)" strokeWidth="3" 
                    style={{animation: 'progress 1s ease-out forwards'}}/>
                </svg>
                <div className="position-absolute top-50 start-50 translate-middle fw-bold fs-5 text-primary">
                  {setoran.info_dasar.persentase_progres_setor}%
                </div>
              </div>
              <p className="mt-2 mb-0 fw-bold">{setoran.info_dasar.total_sudah_setor} / {setoran.info_dasar.total_wajib_setor} Surah</p>
            </div>
          </div>
        </div>

        {/* Ringkasan */}
        <div className="row mb-4 fade-in" style={{animationDelay: '0.1s'}}>
          {setoran.ringkasan.map((r, i) => (
            <div className="col-md mb-3" key={r.label}>
              <div className="glass-card p-3 text-center h-100 hover-lift">
                <h6 className="fw-bold text-muted mb-2">{r.label}</h6>
                <h3 className="mb-0 text-primary">{r.total_sudah_setor}<span className="text-muted fs-6">/{r.total_wajib_setor}</span></h3>
              </div>
            </div>
          ))}
        </div>

        {/* Action Panel */}
        <div className="glass-card mb-4 fade-in overflow-hidden" style={{animationDelay: '0.2s'}}>
          <ul className="nav nav-tabs bg-light px-3 pt-3 border-bottom-0">
            <li className="nav-item">
              <button className={`nav-link fw-bold ${activeTab === 'setoran' ? 'active' : ''}`} onClick={() => setActiveTab('setoran')}>
                <FaBookOpen className="me-2" />Daftar Setoran
              </button>
            </li>
            <li className="nav-item">
              <button className={`nav-link fw-bold ${activeTab === 'log' ? 'active' : ''}`} onClick={() => setActiveTab('log')}>
                <FaHistory className="me-2" />Log Muroja'ah
              </button>
            </li>
          </ul>

          <div className="p-4">
            {activeTab === 'setoran' && (
              <>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold mb-0">Pilih Surah</h5>
                  <div>
                    <span className="text-muted me-3">{selectedSurah.length} terpilih</span>
                    <button className="btn btn-success me-2 rounded-pill px-3 shadow-sm" onClick={handleSimpanSetoran} disabled={selectedSurah.length === 0}>
                      <FaCheck className="me-1" /> Validasi
                    </button>
                    <button className="btn btn-danger rounded-pill px-3 shadow-sm" onClick={handleBatalSetoran} disabled={selectedSurah.length === 0}>
                      <FaTimes className="me-1" /> Batalkan
                    </button>
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="table table-custom table-hover">
                    <thead>
                      <tr>
                        <th width="5%"></th>
                        <th width="25%">Surah</th>
                        <th width="15%">Label</th>
                        <th width="20%">Status</th>
                        <th width="35%">Info Validasi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {setoran.detail.map(surah => (
                        <tr key={surah.id} className={selectedSurah.some(s => s.id_komponen_setoran === surah.id) ? 'table-primary bg-opacity-10' : ''}>
                          <td>
                            <div className="custom-checkbox form-check">
                              <input 
                                className="form-check-input" 
                                type="checkbox" 
                                id={`check-${surah.id}`}
                                checked={selectedSurah.some(s => s.id_komponen_setoran === surah.id)}
                                onChange={() => handleCheckboxChange(surah)}
                              />
                            </div>
                          </td>
                          <td>
                            <label className="form-check-label w-100" htmlFor={`check-${surah.id}`} style={{cursor: 'pointer'}}>
                              <div className="fw-bold">{surah.nama}</div>
                              <div className="text-muted small font-monospace">{surah.nama_arab}</div>
                            </label>
                          </td>
                          <td><span className="badge bg-secondary">{surah.label}</span></td>
                          <td>
                            {surah.sudah_setor ? (
                              <span className="badge badge-success-soft"><i className="fas fa-check-circle me-1"></i>Selesai</span>
                            ) : (
                              <span className="badge badge-warning-soft"><i className="fas fa-clock me-1"></i>Belum</span>
                            )}
                          </td>
                          <td>
                            {surah.info_setoran ? (
                              <small className="text-muted">
                                Divalidasi: {surah.info_setoran.tgl_validasi}<br/>
                                Oleh: {surah.info_setoran.dosen_yang_mengesahkan?.nama}
                              </small>
                            ) : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {activeTab === 'log' && (
              <div className="table-responsive">
                <table className="table table-custom table-hover">
                  <thead>
                    <tr>
                      <th>Waktu</th>
                      <th>Aksi</th>
                      <th>Keterangan</th>
                      <th>IP & User Agent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {setoran.log.map(log => (
                      <tr key={log.id}>
                        <td><small>{new Date(log.timestamp).toLocaleString('id-ID')}</small></td>
                        <td>
                          {log.aksi === 'VALIDASI' ? (
                            <span className="badge bg-success">VALIDASI</span>
                          ) : (
                            <span className="badge bg-danger">BATALKAN</span>
                          )}
                        </td>
                        <td><small>{log.keterangan}</small></td>
                        <td>
                          <small className="text-muted d-block border-bottom pb-1 mb-1" style={{fontSize:'0.7rem'}}>IP: {log.ip}</small>
                          <small className="text-muted" style={{fontSize:'0.6rem'}}>{log.user_agent}</small>
                        </td>
                      </tr>
                    ))}
                    {setoran.log.length === 0 && (
                      <tr><td colSpan="4" className="text-center text-muted">Belum ada log</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Detail;
