import React, { useState, useEffect } from 'react';

const QuizVersionView = ({ quiz, versionId, onBack }) => {
    const [versionData, setVersionData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadVersionData();
    }, [quiz.id, versionId]);

    const loadVersionData = async () => {
        try {
            setLoading(true);
            const response = await fetch(`/api/quizzes/${quiz.id}/versions/${versionId}`);
            if (response.ok) {
                const data = await response.json();
                setVersionData(data);
            } else {
                console.error('Failed to load version data');
            }
        } catch (error) {
            console.error('Error loading version data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getQuestionTypeLabel = (type) => {
        switch (type) {
            case 'multiple_choice':
                return 'Multiple Choice';
            case 'true_false':
                return 'True/False';
            case 'drag_drop':
                return 'Drag & Drop';
            default:
                return type;
        }
    };

    const renderQuestionPreview = (question) => {
        switch (question.type) {
            case 'multiple_choice':
                return (
                    <div className="mt-3">
                        <div className="space-y-2">
                            {question.options.map((option, index) => (
                                <div key={index} className={`flex items-center p-2 rounded ${
                                    question.correctAnswer.includes(option) 
                                        ? 'bg-green-50 border border-green-200' 
                                        : 'bg-gray-50'
                                }`}>
                                    <span className="text-sm font-medium mr-2">{String.fromCharCode(65 + index)}.</span>
                                    <span className="text-sm">{option}</span>
                                    {question.correctAnswer.includes(option) && (
                                        <span className="ml-auto text-green-600 text-xs font-medium">Correct</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                );
            
            case 'true_false':
                return (
                    <div className="mt-3">
                        <div className="space-y-2">
                            {['True', 'False'].map((option, index) => (
                                <div key={index} className={`flex items-center p-2 rounded ${
                                    question.correctAnswer.includes(option) 
                                        ? 'bg-green-50 border border-green-200' 
                                        : 'bg-gray-50'
                                }`}>
                                    <span className="text-sm">{option}</span>
                                    {question.correctAnswer.includes(option) && (
                                        <span className="ml-auto text-green-600 text-xs font-medium">Correct</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                );
            
            case 'drag_drop':
                return (
                    <div className="mt-3">
                        <div className="space-y-4">
                            <div>
                                <h5 className="font-medium text-sm text-gray-700 mb-2">Topics:</h5>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                                        <span className="font-medium text-blue-900">Topic 1:</span> {question.options[0] || 'Not set'}
                                    </div>
                                    <div className="p-3 bg-purple-50 border border-purple-200 rounded">
                                        <span className="font-medium text-purple-900">Topic 2:</span> {question.options[1] || 'Not set'}
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h5 className="font-medium text-sm text-gray-700 mb-2">Terms and Assignments:</h5>
                                <div className="space-y-2">
                                    {question.options.slice(2).map((term, termIndex) => {
                                        const topicIndex = question.correctAnswer[termIndex] || 0;
                                        const topicName = question.options[topicIndex] || `Topic ${topicIndex + 1}`;
                                        return (
                                            <div key={termIndex} className={`flex items-center justify-between p-2 rounded text-sm ${
                                                topicIndex === 0 ? 'bg-blue-50 border border-blue-200' : 'bg-purple-50 border border-purple-200'
                                            }`}>
                                                <span className="font-medium">{term}</span>
                                                <span className={`text-xs px-2 py-1 rounded ${
                                                    topicIndex === 0 ? 'bg-blue-200 text-blue-800' : 'bg-purple-200 text-purple-800'
                                                }`}>
                                                    → {topicName}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            
            default:
                return null;
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-gray-500">Loading version...</div>
            </div>
        );
    }

    if (!versionData) {
        return (
            <div className="bg-white shadow sm:rounded-lg p-6">
                <div className="text-center">
                    <p className="text-gray-500">Version not found.</p>
                    <button
                        onClick={onBack}
                        className="mt-4 bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm font-medium"
                    >
                        Back to History
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white shadow sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <div className="flex items-center space-x-3 mb-2">
                            <h2 className="text-2xl font-bold text-gray-900">{versionData.title}</h2>
                            <span className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
                                Version {versionData.version}
                            </span>
                            <span className="bg-yellow-100 text-yellow-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
                                Historical View
                            </span>
                        </div>
                        <p className="text-gray-600 mt-1">{versionData.description}</p>
                        <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                versionData.isActive
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-gray-100 text-gray-800'
                            }`}>
                                {versionData.isActive ? 'Active' : 'Inactive'}
                            </span>
                            <span>Created: {new Date(versionData.createdAt).toLocaleDateString()}</span>
                            {versionData.createdBy && (
                                <span>by {versionData.createdBy}</span>
                            )}
                        </div>
                        {versionData.changeNotes && (
                            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded">
                                <p className="text-sm text-blue-800 italic">"{versionData.changeNotes}"</p>
                            </div>
                        )}
                    </div>
                    <div className="flex space-x-3">
                        <button
                            onClick={onBack}
                            className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm font-medium"
                        >
                            Back to History
                        </button>
                    </div>
                </div>

                <div className="border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                        Questions ({versionData.questions?.length || 0})
                    </h3>
                    
                    {!versionData.questions || versionData.questions.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            <p>No questions in this version.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {versionData.questions.map((question, index) => (
                                <div key={question.id || index} className="bg-gray-50 rounded-lg p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-3 mb-2">
                                                <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                                    Question {question.position || index + 1}
                                                </span>
                                                <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                                    {getQuestionTypeLabel(question.type)}
                                                </span>
                                                {question.isRequired && (
                                                    <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                                        Required
                                                    </span>
                                                )}
                                            </div>
                                            <h4 className="text-lg font-medium text-gray-900 mb-2">
                                                {question.title}
                                            </h4>
                                            <p className="text-gray-700 mb-3">{question.question}</p>
                                        </div>
                                    </div>

                                    {renderQuestionPreview(question)}

                                    {question.explanation && (
                                        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
                                            <h5 className="font-medium text-sm text-blue-900 mb-1">Explanation:</h5>
                                            <p className="text-sm text-blue-800">{question.explanation}</p>
                                        </div>
                                    )}

                                    {question.category && (
                                        <div className="mt-3 text-xs text-gray-500">
                                            Category: {question.category}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default QuizVersionView;