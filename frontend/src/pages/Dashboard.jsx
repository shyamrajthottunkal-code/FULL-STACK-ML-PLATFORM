import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

const Dashboard = () => {
    const [datasets, setDatasets] = useState([]);
    const [models, setModels] = useState([]);
    const [file, setFile] = useState(null);
    const [modelWeights, setModelWeights] = useState(null);
    const [modelName, setModelName] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        if (!user) {
            navigate('/login');
        } else {
            fetchData();
        }
    }, [navigate, user]);

    const fetchData = async () => {
        try {
            const dataRes = await API.get('/data/list');
            setDatasets(dataRes.data);

            const modelRes = await API.get('/model/list');
            setModels(modelRes.data);
        } catch (error) {
            console.error(error);
            if (error.response && error.response.status === 401) {
                logout();
            }
        }
    };

    const logout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    const handleFileUpload = async (e) => {
        e.preventDefault();
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);
        setLoading(true);

        try {
            await API.post('/data/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            alert('File uploaded successfully');
            setFile(null);
            fetchData();
        } catch (error) {
            console.error(error);
            alert('Upload failed');
        } finally {
            setLoading(false);
        }
    };

    const handleModelSave = async (e) => {
        e.preventDefault();
        if (!modelWeights || !modelName) return;

        const formData = new FormData();
        formData.append('weights', modelWeights);
        formData.append('name', modelName);
        formData.append('architecture', JSON.stringify({ layers: [] })); // Placeholder architecture
        formData.append('description', 'Uploaded from dashboard');

        setLoading(true);

        try {
            await API.post('/model/save', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            alert('Model saved successfully');
            setModelName('');
            setModelWeights(null);
            fetchData();
        } catch (error) {
            console.error(error);
            alert('Model save failed');
        } finally {
            setLoading(false);
        }
    };

    const downloadDataset = async (id, name) => {
        try {
            const response = await API.get(`/data/${id}/download`, {
                responseType: 'blob',
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', name);
            document.body.appendChild(link);
            link.click();
        } catch (error) {
            console.error(error);
            alert('Download failed');
        }
    };

    return (
        <div>
            <nav className="navbar">
                <h1>ML Platform</h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <span>Welcome, <strong>{user?.username}</strong></span>
                    <button onClick={logout} className="btn" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>Logout</button>
                </div>
            </nav>

            <div className="grid">
                {/* Upload Section */}
                <div className="card">
                    <h2>📂 Upload Dataset</h2>
                    <p style={{ marginBottom: '15px', fontSize: '0.9rem', opacity: 0.8 }}>Supported: CSV, JSON, Images</p>
                    <form onSubmit={handleFileUpload}>
                        <div className="input-group">
                            <input
                                type="file"
                                onChange={(e) => setFile(e.target.files[0])}
                                accept=".csv,.json,.png,.jpg"
                                style={{ padding: '0.5rem' }}
                            />
                        </div>
                        <button type="submit" className="btn" disabled={loading || !file} style={{ width: '100%' }}>
                            {loading ? 'Uploading...' : 'Upload Dataset'}
                        </button>
                    </form>
                </div>

                {/* Model Save Section */}
                <div className="card">
                    <h2>💾 Save Model</h2>
                    <p style={{ marginBottom: '15px', fontSize: '0.9rem', opacity: 0.8 }}>Save architecture & weights</p>
                    <form onSubmit={handleModelSave}>
                        <div className="input-group">
                            <input
                                type="text"
                                placeholder="Model Name"
                                value={modelName}
                                onChange={(e) => setModelName(e.target.value)}
                            />
                        </div>
                        <div className="input-group">
                            <label style={{ fontSize: '0.9rem' }}>Weights File (.bin)</label>
                            <input
                                type="file"
                                onChange={(e) => setModelWeights(e.target.files[0])}
                                style={{ padding: '0.5rem' }}
                            />
                        </div>
                        <button type="submit" className="btn" disabled={loading || !modelWeights || !modelName} style={{ width: '100%' }}>
                            {loading ? 'Saving...' : 'Save Model'}
                        </button>
                    </form>
                </div>
            </div>

            <div style={{ marginTop: '2rem' }}>
                <h2>My Datasets</h2>
                {datasets.length === 0 ? <p style={{ opacity: 0.6 }}>No datasets uploaded.</p> : (
                    <div style={{ display: 'grid', gap: '10px' }}>
                        {datasets.map((ds) => (
                            <div key={ds._id} className="list-item">
                                <div>
                                    <strong style={{ fontSize: '1.1rem' }}>{ds.name}</strong>
                                    <br />
                                    <span style={{ fontSize: '0.85rem', opacity: 0.7 }}>Size: {(ds.size / 1024).toFixed(2)} KB • Uploaded on {new Date(ds.createdAt).toLocaleDateString()}</span>
                                </div>
                                <button onClick={() => downloadDataset(ds._id, ds.name)} className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem' }}>
                                    Download
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div style={{ marginTop: '2rem' }}>
                <h2>My Models</h2>
                {models.length === 0 ? <p style={{ opacity: 0.6 }}>No models saved.</p> : (
                    <div style={{ display: 'grid', gap: '10px' }}>
                        {models.map((model) => (
                            <div key={model._id} className="list-item">
                                <div>
                                    <strong style={{ fontSize: '1.1rem' }}>{model.name}</strong>
                                    <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>{model.description}</p>
                                    <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>Saved on {new Date(model.createdAt).toLocaleDateString()}</span>
                                </div>
                                <div style={{ fontSize: '1.5rem', opacity: 0.2 }}>🧠</div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
