import React, { useState, useEffect } from 'react';

const QuizVersionHistory = ({ quiz, onBack, onViewVersion, onRestoreVersion }) => {
    const [versions, setVersions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedVersion, setSelectedVersion] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showRestoreModal, setShowRestoreModal] = useState(false);
    const [restoreNotes, setRestoreNotes] = useState('');
    const [createNotes, setCreateNotes] = useState('');

    useEffect(() => {
        loadVersionHistory();
    }, [quiz.id]);

    const loadVersionHistory = async () => {
        try {
            setLoading(true);
            const response = await fetch(`/api/quizzes/${quiz.id}/versions`);
            if (response.ok) {
                const data = await response.json();
                setVersions(data.versions);
            } else {
                console.error('Failed to load version history');
            }
        } catch (error) {
            console.error('Error loading version history:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateVersion = async () => {
        try {
            const response = await fetch(`/api/quizzes/${quiz.id}/versions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    changeNotes: createNotes || 'Manual version created',
                    createdBy: 'User' // You can replace this with actual user info
                }),
            });

            if (response.ok) {
                setShowCreateModal(false);
                setCreateNotes('');
                await loadVersionHistory();
            } else {
                console.error('Failed to create version');
            }
        } catch (error) {
            console.error('Error creating version:', error);
        }
    };

    const handleRestoreVersion = async (version) => {
        try {
            const response = await fetch(`/api/quizzes/${quiz.id}/versions/${version.id}/restore`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    restoreNotes: restoreNotes || `Restored from version ${version.version}`,
                    createdBy: 'User'
                }),
            });

            if (response.ok) {
                setShowRestoreModal(false);
                setRestoreNotes('');
                setSelectedVersion(null);
                if (onRestoreVersion) {
                    onRestoreVersion();
                }
            } else {
                console.error('Failed to restore version');
            }
        } catch (error) {
            console.error('Error restoring version:', error);
        }
    };

    const handleDeleteVersion = async (versionId) => {
        if (!window.confirm('Are you sure you want to delete this version? This action cannot be undone.')) {
            return;
        }

        try {
            const response = await fetch(`/api/quizzes/${quiz.id}/versions/${versionId}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                await loadVersionHistory();
            } else {
                console.error('Failed to delete version');
            }
        } catch (error) {
            console.error('Error deleting version:', error);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString();
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-gray-500">Loading version history...</div>
            </div>
        );
    }

    return (
        <div className="bg-white shadow sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Version History</h2>
                        <p className="text-gray-600 mt-1">Quiz: {quiz.title}</p>
                        <p className="text-sm text-gray-500">Current Version: {quiz.version}</p>
                    </div>
                    <div className="flex space-x-3">
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                        >
                            Create Version
                        </button>
                        <button
                            onClick={onBack}
                            className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm font-medium"
                        >
                            Back to Quiz
                        </button>
                    </div>
                </div>

                <div className="space-y-4">
                    {versions.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            <p>No version history available.</p>
                            <p className="text-sm mt-2">Create a version to start tracking changes.</p>
                        </div>
                    ) : (
                        versions.map((version) => (
                            <div key={version.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-3 mb-2">
                                            <span className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
                                                {version.version}
                                            </span>
                                            <span className="text-sm text-gray-500">
                                                {formatDate(version.createdAt)}
                                            </span>
                                            {version.createdBy && (
                                                <span className="text-sm text-gray-500">
                                                    by {version.createdBy}
                                                </span>
                                            )}
                                        </div>
                                        <h4 className="text-lg font-medium text-gray-900 mb-1">
                                            {version.title}
                                        </h4>
                                        {version.description && (
                                            <p className="text-gray-600 mb-2">{version.description}</p>
                                        )}
                                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                                            <span>{version.questionCount} questions</span>
                                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                                version.isActive
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-gray-100 text-gray-800'
                                            }`}>
                                                {version.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>
                                        {version.changeNotes && (
                                            <p className="text-sm text-gray-600 mt-2 italic">
                                                "{version.changeNotes}"
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex space-x-2 ml-4">
                                        <button
                                            onClick={() => onViewVersion && onViewVersion(version)}
                                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                        >
                                            View
                                        </button>
                                        <button
                                            onClick={() => {
                                                setSelectedVersion(version);
                                                setShowRestoreModal(true);
                                            }}
                                            className="text-green-600 hover:text-green-800 text-sm font-medium"
                                        >
                                            Restore
                                        </button>
                                        <button
                                            onClick={() => handleDeleteVersion(version.id)}
                                            className="text-red-600 hover:text-red-800 text-sm font-medium"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Create Version Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Version</h3>
                        <div className="mb-4">
                            <label htmlFor="createNotes" className="block text-sm font-medium text-gray-700 mb-2">
                                Change Notes
                            </label>
                            <textarea
                                id="createNotes"
                                rows={3}
                                value={createNotes}
                                onChange={(e) => setCreateNotes(e.target.value)}
                                className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Describe what changes you're saving..."
                            />
                        </div>
                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={() => {
                                    setShowCreateModal(false);
                                    setCreateNotes('');
                                }}
                                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreateVersion}
                                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                            >
                                Create Version
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Restore Version Modal */}
            {showRestoreModal && selectedVersion && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">
                            Restore Version {selectedVersion.version}
                        </h3>
                        <div className="mb-4">
                            <p className="text-sm text-gray-600 mb-3">
                                This will replace the current quiz content with the selected version.
                                A backup of the current state will be created automatically.
                            </p>
                            <label htmlFor="restoreNotes" className="block text-sm font-medium text-gray-700 mb-2">
                                Restore Notes (optional)
                            </label>
                            <textarea
                                id="restoreNotes"
                                rows={2}
                                value={restoreNotes}
                                onChange={(e) => setRestoreNotes(e.target.value)}
                                className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Reason for restoring this version..."
                            />
                        </div>
                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={() => {
                                    setShowRestoreModal(false);
                                    setSelectedVersion(null);
                                    setRestoreNotes('');
                                }}
                                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleRestoreVersion(selectedVersion)}
                                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                            >
                                Restore Version
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default QuizVersionHistory;
