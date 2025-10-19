// Dashboard Page Component
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import KPIs from '../components/KPIs';
import TopIssues from '../components/TopIssues';
import SentimentChart from '../components/SentimentChart';
import FeedbackFeed from '../components/FeedbackFeed';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function DashboardPage() {
    const { projectId } = useParams();
    const { user, getIdToken, signOut } = useAuth();
    const navigate = useNavigate();
    
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch user's projects
    useEffect(() => {
        fetchProjects();
    }, []);

    // Fetch dashboard data when project changes
    useEffect(() => {
        if (selectedProject) {
            fetchDashboardData(selectedProject);
        }
    }, [selectedProject]);

    // Set selected project from URL or first project
    useEffect(() => {
        if (projects.length > 0) {
            if (projectId) {
                const project = projects.find(p => p.id === parseInt(projectId));
                setSelectedProject(project?.id || projects[0].id);
            } else {
                setSelectedProject(projects[0].id);
            }
        }
    }, [projects, projectId]);

    const fetchProjects = async () => {
        try {
            const token = await getIdToken();
            const response = await fetch(`${API_URL}/api/projects`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) throw new Error('Failed to fetch projects');

            const data = await response.json();
            setProjects(data.projects || []);
        } catch (err) {
            console.error('Error fetching projects:', err);
            setError('Failed to load projects');
        }
    };

    const fetchDashboardData = async (projId) => {
        try {
            setLoading(true);
            setError(null);

            const token = await getIdToken();
            const response = await fetch(`${API_URL}/api/dashboard/${projId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) throw new Error('Failed to fetch dashboard data');

            const data = await response.json();
            setDashboardData(data);
        } catch (err) {
            console.error('Error fetching dashboard:', err);
            setError('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const handleProjectChange = (projId) => {
        setSelectedProject(projId);
        navigate(`/dashboard/${projId}`);
    };

    const handleSignOut = async () => {
        try {
            await signOut();
            navigate('/login');
        } catch (err) {
            console.error('Sign out error:', err);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900">
            {/* Header */}
            <header className="bg-gray-800 border-b border-gray-700 shadow-lg">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-6">
                            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                                Aura
                            </h1>
                            
                            {/* Project Selector */}
                            {projects.length > 0 && (
                                <select
                                    value={selectedProject || ''}
                                    onChange={(e) => handleProjectChange(e.target.value)}
                                    className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    {projects.map(project => (
                                        <option key={project.id} value={project.id}>
                                            {project.name}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>

                        <div className="flex items-center gap-4">
                            <Link
                                to="/settings"
                                className="text-gray-300 hover:text-white px-3 py-2 rounded-lg hover:bg-gray-700 transition"
                            >
                                Settings
                            </Link>
                            <div className="flex items-center gap-3">
                                <span className="text-sm text-gray-400">{user?.email}</span>
                                <button
                                    onClick={handleSignOut}
                                    className="text-gray-400 hover:text-white text-sm"
                                >
                                    Sign Out
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {loading && (
                    <div className="flex items-center justify-center py-20">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                            <p className="mt-4 text-gray-400">Loading dashboard...</p>
                        </div>
                    </div>
                )}

                {error && (
                    <div className="bg-red-500 bg-opacity-10 border border-red-500 text-red-400 px-6 py-4 rounded-lg">
                        <p>{error}</p>
                    </div>
                )}

                {!loading && !error && projects.length === 0 && (
                    <div className="text-center py-20">
                        <p className="text-gray-400 text-lg mb-4">No projects yet</p>
                        <Link
                            to="/settings"
                            className="inline-block bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition"
                        >
                            Create Your First Project
                        </Link>
                    </div>
                )}

                {!loading && !error && dashboardData && (
                    <div className="space-y-8">
                        {/* KPIs */}
                        <KPIs data={dashboardData.kpis} />

                        {/* Charts and Issues Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <SentimentChart data={dashboardData.sentimentTrends} />
                            <TopIssues issues={dashboardData.topIssues} />
                        </div>

                        {/* Feedback Feed */}
                        <FeedbackFeed feedback={dashboardData.recentFeedback} />
                    </div>
                )}
            </main>
        </div>
    );
}
