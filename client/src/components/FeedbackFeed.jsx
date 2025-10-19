// Feedback Feed Component - Scrollable list of individual feedback items
export default function FeedbackFeed({ feedback }) {
    if (!feedback || feedback.length === 0) {
        return (
            <div className="bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-700">
                <h2 className="text-xl font-semibold text-white mb-4">Recent Feedback</h2>
                <p className="text-gray-400 text-center py-8">No feedback yet</p>
            </div>
        );
    }

    const sentimentColors = {
        positive: 'bg-green-900 text-green-400 border-green-600',
        negative: 'bg-red-900 text-red-400 border-red-600',
        neutral: 'bg-gray-700 text-gray-400 border-gray-600',
        mixed: 'bg-yellow-900 text-yellow-400 border-yellow-600'
    };

    const sentimentEmojis = {
        positive: '😊',
        negative: '😞',
        neutral: '😐',
        mixed: '🤔'
    };

    const sourceIcons = {
        google_reviews: '🔍',
        twitter: '🐦',
        instagram: '📸',
        facebook: '👍',
        zendesk: '🎫',
        intercom: '💬',
        custom: '📋'
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
        <div className="bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-700">
            <h2 className="text-xl font-semibold text-white mb-4">Recent Feedback</h2>
            <div className="space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar">
                {feedback.map((item) => (
                    <div
                        key={item.id}
                        className="bg-gray-700 rounded-lg p-5 hover:bg-gray-650 transition-colors border border-gray-600"
                    >
                        {/* Header */}
                        <div className="flex items-start justify-between gap-3 mb-3">
                            <div className="flex items-center gap-2 flex-1">
                                <span className="text-xl">
                                    {sourceIcons[item.source_type] || '📋'}
                                </span>
                                <div>
                                    <p className="text-sm font-medium text-white">
                                        {item.author || 'Anonymous'}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {formatDate(item.timestamp)}
                                    </p>
                                </div>
                            </div>
                            {item.sentiment && (
                                <div className="flex items-center gap-2">
                                    <span className="text-xl">
                                        {sentimentEmojis[item.sentiment] || '😐'}
                                    </span>
                                    <span
                                        className={`text-xs px-2 py-1 rounded border ${
                                            sentimentColors[item.sentiment] || sentimentColors.neutral
                                        }`}
                                    >
                                        {item.sentiment}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* AI Summary (if available) */}
                        {item.summary && (
                            <div className="mb-3 p-3 bg-gray-800 rounded border border-gray-600">
                                <p className="text-sm text-blue-400 font-medium mb-1">
                                    🤖 AI Summary
                                </p>
                                <p className="text-sm text-gray-300 leading-relaxed">
                                    {item.summary}
                                </p>
                            </div>
                        )}

                        {/* Original Content */}
                        <p className="text-sm text-gray-300 leading-relaxed mb-3">
                            {item.raw_content}
                        </p>

                        {/* Tags */}
                        {item.tags && item.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {item.tags.map((tag, index) => (
                                    <span
                                        key={index}
                                        className="text-xs px-2 py-1 bg-gray-600 text-gray-300 rounded"
                                    >
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* Status Badge */}
                        {item.status === 'pending' && (
                            <div className="mt-3 pt-3 border-t border-gray-600">
                                <span className="text-xs text-yellow-400">
                                    ⏳ Pending AI analysis...
                                </span>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
