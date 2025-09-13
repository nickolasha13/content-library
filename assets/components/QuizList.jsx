import React from 'react';

const QuizList = ({ quizzes, onView, onEdit, onDelete }) => {
    return (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <div className="px-4 py-5 sm:p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">All Quizzes</h2>
                
                {quizzes.length === 0 ? (
                    <div className="text-center py-8">
                        <p className="text-gray-500">No quizzes found. Create your first quiz to get started.</p>
                    </div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {quizzes.map((quiz) => (
                            <div key={quiz.id} className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                                <div className="p-6">
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className="text-lg font-semibold text-gray-900 truncate">
                                            {quiz.title}
                                        </h3>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            quiz.isActive
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-gray-100 text-gray-800'
                                        }`}>
                                            {quiz.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                    
                                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                        {quiz.description || 'No description provided'}
                                    </p>
                                    
                                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                                        <span>Version: {quiz.version}</span>
                                        <span>{quiz.questions?.length || 0} questions</span>
                                    </div>
                                    
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => onView(quiz)}
                                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md text-sm font-medium"
                                        >
                                            View
                                        </button>
                                        <button
                                            onClick={() => onEdit(quiz)}
                                            className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-md text-sm font-medium"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => onDelete(quiz.id)}
                                            className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-medium"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default QuizList;