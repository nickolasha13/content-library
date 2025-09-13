import React, { useState, useEffect } from 'react';

const QuestionForm = ({ question, categories, tags, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        title: '',
        question: '',
        type: 'multiple_choice',
        options: ['', '', '', ''],
        correctAnswer: [],
        explanation: '',
        isRequired: true,
        category: '',
        tags: []
    });

    useEffect(() => {
        if (question) {
            let correctAnswerIndices = [];
            if (question.correctAnswer && question.options) {
                if (question.type === 'multiple_choice') {
                    correctAnswerIndices = question.correctAnswer
                        .map(answer => question.options.indexOf(answer))
                        .filter(index => index !== -1);
                } else if (question.type === 'true_false') {
                    correctAnswerIndices = question.correctAnswer.map(answer => answer === 'True' ? 0 : 1);
                } else if (question.type === 'drag_drop') {
                    correctAnswerIndices = question.correctAnswer || [];
                }
            }

            setFormData({
                title: question.title || '',
                question: question.question || '',
                type: question.type || 'multiple_choice',
                options: question.options || ['', '', '', ''],
                correctAnswer: correctAnswerIndices,
                explanation: question.explanation || '',
                isRequired: question.isRequired !== undefined ? question.isRequired : true,
                category: question.category || '',
                tags: question.tags || []
            });
        }
    }, [question]);

    const handleSubmit = (e) => {
        e.preventDefault();

        const transformedData = { ...formData };

        if (formData.type === 'multiple_choice') {
            transformedData.correctAnswer = formData.correctAnswer.map(index => formData.options[index]).filter(Boolean);
        } else if (formData.type === 'true_false') {
            transformedData.correctAnswer = formData.correctAnswer.map(index => index === 0 ? 'True' : 'False');
        } else if (formData.type === 'drag_drop') {
            transformedData.correctAnswer = formData.correctAnswer;
        }

        onSave(transformedData);
    };

    const handleOptionChange = (index, value) => {
        const newOptions = [...formData.options];
        newOptions[index] = value;
        setFormData({ ...formData, options: newOptions });
    };

    const addOption = () => {
        setFormData({ ...formData, options: [...formData.options, ''] });
    };

    const removeOption = (index) => {
        if (formData.options.length > 2) {
            const newOptions = formData.options.filter((_, i) => i !== index);
            const newCorrectAnswer = formData.correctAnswer.filter(answer => answer !== index)
                .map(answer => answer > index ? answer - 1 : answer);
            setFormData({
                ...formData,
                options: newOptions,
                correctAnswer: newCorrectAnswer
            });
        }
    };

    const handleCorrectAnswerChange = (index) => {
        if (formData.type === 'multiple_choice') {
            const newCorrectAnswer = formData.correctAnswer.includes(index)
                ? formData.correctAnswer.filter(i => i !== index)
                : [...formData.correctAnswer, index];
            setFormData({ ...formData, correctAnswer: newCorrectAnswer });
        } else if (formData.type === 'true_false') {
            setFormData({ ...formData, correctAnswer: [index] });
        }
    };

    const handleDragDropTopicChange = (topicIndex, value) => {
        const newOptions = [...formData.options];
        newOptions[topicIndex] = value;
        setFormData({ ...formData, options: newOptions });
    };

    const handleDragDropTermChange = (termIndex, value) => {
        const newCorrectAnswer = [...formData.correctAnswer];
        newCorrectAnswer[termIndex] = value;
        setFormData({ ...formData, correctAnswer: newCorrectAnswer });
    };

    const renderQuestionTypeFields = () => {
        switch (formData.type) {
            case 'multiple_choice':
                return (
                    <div>
                        <div className="flex justify-between items-center mb-3">
                            <label className="block text-sm font-medium text-gray-700">
                                Answer Options *
                            </label>
                            <button
                                type="button"
                                onClick={addOption}
                                className="text-blue-600 hover:text-blue-800 text-sm"
                            >
                                Add Option
                            </button>
                        </div>
                        <div className="space-y-3">
                            {formData.options.map((option, index) => (
                                <div key={index} className="flex items-center space-x-3">
                                    <input
                                        type="checkbox"
                                        checked={formData.correctAnswer.includes(index)}
                                        onChange={() => handleCorrectAnswerChange(index)}
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                    />
                                    <input
                                        type="text"
                                        value={option}
                                        onChange={(e) => handleOptionChange(index, e.target.value)}
                                        placeholder={`Option ${index + 1}`}
                                        className="flex-1 border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                    />
                                    {formData.options.length > 2 && (
                                        <button
                                            type="button"
                                            onClick={() => removeOption(index)}
                                            className="text-red-600 hover:text-red-800"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case 'true_false':
                return (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                            Correct Answer *
                        </label>
                        <div className="space-y-2">
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="correct_answer"
                                    checked={formData.correctAnswer.includes(0)}
                                    onChange={() => setFormData({ ...formData, correctAnswer: [0], options: ['True', 'False'] })}
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                                />
                                <span className="ml-2">True</span>
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="correct_answer"
                                    checked={formData.correctAnswer.includes(1)}
                                    onChange={() => setFormData({ ...formData, correctAnswer: [1], options: ['True', 'False'] })}
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                                />
                                <span className="ml-2">False</span>
                            </label>
                        </div>
                    </div>
                );

            case 'drag_drop':
                return (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                                Topics (Categories for terms)
                            </label>
                            <div className="space-y-2">
                                {[0, 1].map(topicIndex => (
                                    <input
                                        key={topicIndex}
                                        type="text"
                                        value={formData.options[topicIndex] || ''}
                                        onChange={(e) => handleDragDropTopicChange(topicIndex, e.target.value)}
                                        placeholder={`Topic ${topicIndex + 1}`}
                                        className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                    />
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                                Terms and their correct topic (0 or 1)
                            </label>
                            <div className="space-y-2">
                                {(formData.options.slice(2) || []).map((term, termIndex) => (
                                    <div key={termIndex} className="flex items-center space-x-3">
                                        <input
                                            type="text"
                                            value={term}
                                            onChange={(e) => {
                                                const newOptions = [...formData.options];
                                                newOptions[termIndex + 2] = e.target.value;
                                                setFormData({ ...formData, options: newOptions });
                                            }}
                                            placeholder={`Term ${termIndex + 1}`}
                                            className="flex-1 border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                        />
                                        <select
                                            value={formData.correctAnswer[termIndex] || 0}
                                            onChange={(e) => handleDragDropTermChange(termIndex, parseInt(e.target.value))}
                                            className="border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            <option value={0}>Topic 1</option>
                                            <option value={1}>Topic 2</option>
                                        </select>
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    onClick={() => {
                                        const newOptions = [...formData.options, ''];
                                        const newCorrectAnswer = [...formData.correctAnswer, 0];
                                        setFormData({ ...formData, options: newOptions, correctAnswer: newCorrectAnswer });
                                    }}
                                    className="text-blue-600 hover:text-blue-800 text-sm"
                                >
                                    Add Term
                                </button>
                            </div>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="bg-white shadow sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">
                    {question ? 'Edit Question' : 'Add New Question'}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                            Question Title *
                        </label>
                        <input
                            type="text"
                            id="title"
                            required
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label htmlFor="question" className="block text-sm font-medium text-gray-700">
                            Question Text *
                        </label>
                        <textarea
                            id="question"
                            required
                            rows={3}
                            value={formData.question}
                            onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label htmlFor="type" className="block text-sm font-medium text-gray-700">
                            Question Type *
                        </label>
                        <select
                            id="type"
                            value={formData.type}
                            onChange={(e) => setFormData({ ...formData, type: e.target.value, options: ['', '', '', ''], correctAnswer: [] })}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="multiple_choice">Multiple Choice</option>
                            <option value="true_false">True/False</option>
                            <option value="drag_drop">Drag & Drop</option>
                        </select>
                    </div>

                    {renderQuestionTypeFields()}

                    <div>
                        <label htmlFor="explanation" className="block text-sm font-medium text-gray-700">
                            Explanation (optional)
                        </label>
                        <textarea
                            id="explanation"
                            rows={2}
                            value={formData.explanation}
                            onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Explain the correct answer..."
                        />
                    </div>

                    <div>
                        <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                            Category
                        </label>
                        <select
                            id="category"
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Select a category...</option>
                            {categories.map((category) => (
                                <option key={category.id} value={`/api/categories/${category.id}`}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center">
                        <input
                            id="isRequired"
                            type="checkbox"
                            checked={formData.isRequired}
                            onChange={(e) => setFormData({ ...formData, isRequired: e.target.checked })}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <label htmlFor="isRequired" className="ml-2 block text-sm text-gray-900">
                            Required Question
                        </label>
                    </div>

                    <div className="flex justify-end space-x-3">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md shadow-sm text-sm font-medium"
                        >
                            {question ? 'Update Question' : 'Add Question'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default QuestionForm;
