// Top Issues Component - Display ranked list of issues
export default function TopIssues({ issues }) {
    if (!issues || issues.length === 0) {
        return (
            <div className="bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-700">
                <h2 className="text-xl font-semibold text-white mb-4">Top Issues</h2>
                <p className="text-gray-400 text-center py-8">No issues detected yet</p>
            </div>
        );
    }

    const severityColors = {
        critical: 'text-red-400 bg-red-900 border-red-600',
        high: 'text-orange-400 bg-orange-900 border-orange-600',
        medium: 'text-yellow-400 bg-yellow-900 border-yellow-600',
        low: 'text-blue-400 bg-blue-900 border-blue-600'
    };

    const categoryIcons = {
        bug: '🐛',
        feature_request: '✨',
        usability: '👤',
        performance: '⚡',
        support: '💬',
        other: '📋'
    };

    return (
        <div className="bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-700">
            <h2 className="text-xl font-semibold text-white mb-4">Top Issues</h2>
            <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
                {issues.map((issue, index) => (
                    <div
                        key={index}
                        className="bg-gray-700 rounded-lg p-4 hover:bg-gray-650 transition-colors"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-xl">
                                        {categoryIcons[issue.category] || '📋'}
                                    </span>
                                    <span className="text-sm font-medium text-gray-300 capitalize">
                                        {issue.category?.replace('_', ' ')}
                                    </span>
                                    <span
                                        className={`text-xs px-2 py-1 rounded border ${
                                            severityColors[issue.severity] || severityColors.low
                                        }`}
                                    >
                                        {issue.severity}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-300 leading-relaxed">
                                    {issue.description}
                                </p>
                            </div>
                            <div className="flex flex-col items-end gap-1">
                                <span className="text-2xl font-bold text-white">
                                    {issue.count}
                                </span>
                                <span className="text-xs text-gray-500">mentions</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
