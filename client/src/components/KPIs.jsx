// KPIs Component - Display Key Performance Indicators
export default function KPIs({ data }) {
    if (!data) return null;

    const kpis = [
        {
            label: 'Total Feedback',
            value: data.totalFeedback || 0,
            icon: '📊',
            color: 'blue'
        },
        {
            label: 'Sentiment Score',
            value: `${Math.round(data.sentimentScore || 50)}%`,
            icon: '💯',
            color: data.sentimentScore >= 70 ? 'green' : data.sentimentScore >= 40 ? 'yellow' : 'red'
        },
        {
            label: 'Positive',
            value: data.sentimentDistribution?.positive || 0,
            icon: '😊',
            color: 'green'
        },
        {
            label: 'Negative',
            value: data.sentimentDistribution?.negative || 0,
            icon: '😞',
            color: 'red'
        },
        {
            label: 'Processed',
            value: data.processedCount || 0,
            icon: '✅',
            color: 'purple'
        },
        {
            label: 'Pending',
            value: data.pendingCount || 0,
            icon: '⏳',
            color: 'yellow'
        }
    ];

    const colorClasses = {
        blue: 'from-blue-500 to-blue-600',
        green: 'from-green-500 to-green-600',
        red: 'from-red-500 to-red-600',
        yellow: 'from-yellow-500 to-yellow-600',
        purple: 'from-purple-500 to-purple-600'
    };

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {kpis.map((kpi, index) => (
                <div
                    key={index}
                    className="bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-700 hover:border-gray-600 transition-all hover:scale-105"
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">{kpi.icon}</span>
                        <div
                            className={`w-2 h-2 rounded-full bg-gradient-to-r ${colorClasses[kpi.color]}`}
                        ></div>
                    </div>
                    <p className="text-gray-400 text-sm mb-1">{kpi.label}</p>
                    <p className="text-3xl font-bold text-white">{kpi.value}</p>
                </div>
            ))}
        </div>
    );
}
