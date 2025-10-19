// Settings Page Component
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function SettingsPage() {
    const { getIdToken } = useAuth();
    
    const [projects, setProjects] = useState([]);
    const [sources, setSources] = useState([]);
    const [selectedProject, setSelectedProject] = useState(null);
    
    const [newProjectName, setNewProjectName] = useState('');
    const [newSource, setNewSource] = useState({ type: 'google_reviews', credentials: {} });
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    useEffect(() => {
        fetchProjects();
    }, []);

    useEffect(() => {
        if (selectedProject) {
            fetchSources(selectedProject);
        }
    }, [selectedProject]);

    const fetchProjects = async () => {
        try {
            const token = await getIdToken();
            const response = await fetch(`${API_URL}/api/projects`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            setProjects(data.projects || []);
            if (data.projects?.length > 0 && !selectedProject) {
                setSelectedProject(data.projects[0].id);
            }
        } catch (err) {
            console.error('Error fetching projects:', err);
        }
    };

    const fetchSources = async (projectId) => {
        try {
            const token = await getIdToken();
            const response = await fetch(`${API_URL}/api/sources/${projectId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            setSources(data.sources || []);
        } catch (err) {
            console.error('Error fetching sources:', err);
        }
    };

    const handleCreateProject = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            const token = await getIdToken();
            const response = await fetch(`${API_URL}/api/projects`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name: newProjectName })
            });

            if (!response.ok) throw new Error('Failed to create project');

            const data = await response.json();
            setSuccess('Project created successfully!');
            setNewProjectName('');
            await fetchProjects();
            setSelectedProject(data.project.id);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAddSource = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            const token = await getIdToken();
            const response = await fetch(`${API_URL}/api/sources`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    projectId: selectedProject,
                    type: newSource.type,
                    credentials: newSource.credentials
                })
            });

            if (!response.ok) throw new Error('Failed to add source');

            setSuccess('Data source added successfully!');
            setNewSource({ type: 'google_reviews', credentials: {} });
            await fetchSources(selectedProject);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteSource = async (sourceId) => {
        if (!confirm('Are you sure you want to delete this data source?')) return;

        try {
            const token = await getIdToken();
            await fetch(`${API_URL}/api/sources/${sourceId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            await fetchSources(selectedProject);
        } catch (err) {
            console.error('Error deleting source:', err);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900">
            {/* Header */}
            <header className="bg-gray-800 border-b border-gray-700 shadow-lg">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-white">Settings</h1>
                        <Link
                            to="/"
                            className="text-blue-400 hover:text-blue-300 transition"
                        >
                            ← Back to Dashboard
                        </Link>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                {/* Messages */}
                {error && (
                    <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-400 px-4 py-3 rounded-lg">
                        {error}
                    </div>
                )}
                {success && (
                    <div className="bg-green-500 bg-opacity-10 border border-green-500 text-green-400 px-4 py-3 rounded-lg">
                        {success}
                    </div>
                )}

                {/* Create Project Section */}
                <section className="bg-gray-800 rounded-xl p-6 shadow-lg">
                    <h2 className="text-xl font-semibold text-white mb-4">Create New Project</h2>
                    <form onSubmit={handleCreateProject} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Project Name
                            </label>
                            <input
                                type="text"
                                value={newProjectName}
                                onChange={(e) => setNewProjectName(e.target.value)}
                                placeholder="e.g., My E-commerce Store"
                                required
                                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition disabled:opacity-50"
                        >
                            {loading ? 'Creating...' : 'Create Project'}
                        </button>
                    </form>
                </section>

                {/* Manage Data Sources Section */}
                <section className="bg-gray-800 rounded-xl p-6 shadow-lg">
                    <h2 className="text-xl font-semibold text-white mb-4">Manage Data Sources</h2>
                    
                    {/* Project Selector */}
                    {projects.length > 0 && (
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Select Project
                            </label>
                            <select
                                value={selectedProject || ''}
                                onChange={(e) => setSelectedProject(parseInt(e.target.value))}
                                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                {projects.map(project => (
                                    <option key={project.id} value={project.id}>
                                        {project.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Existing Sources */}
                    {sources.length > 0 && (
                        <div className="mb-6">
                            <h3 className="text-sm font-medium text-gray-400 mb-3">Connected Sources</h3>
                            <div className="space-y-2">
                                {sources.map(source => (
                                    <div
                                        key={source.id}
                                        className="flex items-center justify-between bg-gray-700 px-4 py-3 rounded-lg"
                                    >
                                        <div>
                                            <p className="text-white font-medium">{source.type.replace('_', ' ').toUpperCase()}</p>
                                            <p className="text-xs text-gray-400">Status: {source.status}</p>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteSource(source.id)}
                                            className="text-red-400 hover:text-red-300 text-sm"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Add New Source Form */}
                    {selectedProject && (
                        <form onSubmit={handleAddSource} className="space-y-4 border-t border-gray-700 pt-6">
                            <h3 className="text-sm font-medium text-gray-400 mb-3">Add New Source</h3>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Source Type
                                </label>
                                <select
                                    value={newSource.type}
                                    onChange={(e) => setNewSource({ ...newSource, type: e.target.value })}
                                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="google_reviews">Google Reviews</option>
                                    <option value="twitter">Twitter</option>
                                    <option value="instagram">Instagram</option>
                                    <option value="facebook">Facebook</option>
                                    <option value="zendesk">Zendesk</option>
                                    <option value="intercom">Intercom</option>
                                    <option value="custom">Custom</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    API Key / Credentials (JSON)
                                </label>
                                <textarea
                                    value={JSON.stringify(newSource.credentials, null, 2)}
                                    onChange={(e) => {
                                        try {
                                            setNewSource({ ...newSource, credentials: JSON.parse(e.target.value) });
                                        } catch (err) {
                                            // Invalid JSON, ignore
                                        }
                                    }}
                                    placeholder='{"api_key": "your_key_here"}'
                                    rows={4}
                                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Enter credentials as JSON. Example: {`{"api_key": "abc123", "account_id": "456"}`}
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition disabled:opacity-50"
                            >
                                {loading ? 'Adding...' : 'Add Data Source'}
                            </button>
                        </form>
                    )}

                    {!selectedProject && projects.length === 0 && (
                        <p className="text-gray-400 text-center py-4">
                            Create a project first to add data sources
                        </p>
                    )}
                </section>
            </main>
        </div>
    );
}
