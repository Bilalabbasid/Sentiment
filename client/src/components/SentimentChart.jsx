// Sentiment Chart Component - Line chart showing sentiment trends over time
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function SentimentChart({ data }) {
    if (!data || data.length === 0) {
        return (
            <div className="bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-700">
                <h2 className="text-xl font-semibold text-white mb-4">Sentiment Trends</h2>
                <p className="text-gray-400 text-center py-8">No data available yet</p>
            </div>
        );
    }

    // Format data for recharts
    const chartData = data.map(item => ({
        date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        Positive: parseInt(item.positive) || 0,
        Negative: parseInt(item.negative) || 0,
        Neutral: parseInt(item.neutral) || 0,
        Mixed: parseInt(item.mixed) || 0
    }));

    // Custom tooltip
    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const total = payload.reduce((sum, entry) => sum + entry.value, 0);
            return (
                <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 shadow-xl">
                    <p className="text-white font-semibold mb-2">{label}</p>
                    {payload.map((entry, index) => (
                        <p key={index} className="text-sm" style={{ color: entry.color }}>
                            {entry.name}: {entry.value} ({total > 0 ? Math.round((entry.value / total) * 100) : 0}%)
                        </p>
                    ))}
                    <p className="text-xs text-gray-400 mt-2 pt-2 border-t border-gray-700">
                        Total: {total}
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-700">
            <h2 className="text-xl font-semibold text-white mb-4">Sentiment Trends</h2>
            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis 
                        dataKey="date" 
                        stroke="#9CA3AF"
                        style={{ fontSize: '12px' }}
                    />
                    <YAxis 
                        stroke="#9CA3AF"
                        style={{ fontSize: '12px' }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend 
                        wrapperStyle={{ fontSize: '14px', paddingTop: '10px' }}
                        iconType="circle"
                    />
                    <Line 
                        type="monotone" 
                        dataKey="Positive" 
                        stroke="#10B981" 
                        strokeWidth={2}
                        dot={{ fill: '#10B981', r: 3 }}
                        activeDot={{ r: 5 }}
                    />
                    <Line 
                        type="monotone" 
                        dataKey="Negative" 
                        stroke="#EF4444" 
                        strokeWidth={2}
                        dot={{ fill: '#EF4444', r: 3 }}
                        activeDot={{ r: 5 }}
                    />
                    <Line 
                        type="monotone" 
                        dataKey="Neutral" 
                        stroke="#6B7280" 
                        strokeWidth={2}
                        dot={{ fill: '#6B7280', r: 3 }}
                        activeDot={{ r: 5 }}
                    />
                    <Line 
                        type="monotone" 
                        dataKey="Mixed" 
                        stroke="#F59E0B" 
                        strokeWidth={2}
                        dot={{ fill: '#F59E0B', r: 3 }}
                        activeDot={{ r: 5 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
