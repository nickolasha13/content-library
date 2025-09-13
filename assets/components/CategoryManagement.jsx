import React, { useState, useEffect } from 'react';

const CategoryManagement = ({ onBack }) => {
    const [categories, setCategories] = useState([]);
    const [newCategory, setNewCategory] = useState({ name: '', description: '' });
    const [editingCategory, setEditingCategory] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        try {
            const response = await fetch('/api/categories');
            if (response.ok) {
                const data = await response.json();
                setCategories(data.member || data['hydra:member'] || []);
            }
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    };

    const handleCreateCategory = async (e) => {
        e.preventDefault();
        if (!newCategory.name.trim()) return;

        setLoading(true);
        try {
            const response = await fetch('/api/categories', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/ld+json',
                },
                body: JSON.stringify(newCategory),
            });
            
            if (response.ok) {
                await loadCategories();
                setNewCategory({ name: '', description: '' });
            } else {
                console.error('Failed to create category');
            }
        } catch (error) {
            console.error('Error creating category:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateCategory = async (e) => {
        e.preventDefault();
        if (!editingCategory || !editingCategory.name.trim()) return;

        setLoading(true);
        try {
            const response = await fetch(`/api/categories/${editingCategory.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/ld+json',
                },
                body: JSON.stringify({
                    name: editingCategory.name,
                    description: editingCategory.description
                }),
            });

            if (response.ok) {
                await loadCategories();
                setEditingCategory(null);
            } else {
                console.error('Failed to update category');
            }
        } catch (error) {
            console.error('Error updating category:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCategory = async (categoryId) => {
        if (!window.confirm('Are you sure you want to delete this category?')) return;

        try {
            const response = await fetch(`/api/categories/${categoryId}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                await loadCategories();
            } else {
                console.error('Failed to delete category');
            }
        } catch (error) {
            console.error('Error deleting category:', error);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Category Management</h2>
                <button
                    onClick={onBack}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md"
                >
                    Back to Quizzes
                </button>
            </div>

            {/* Create New Category */}
            <div className="bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Category</h3>
                    <form onSubmit={handleCreateCategory} className="space-y-4">
                        <div>
                            <label htmlFor="categoryName" className="block text-sm font-medium text-gray-700">
                                Category Name *
                            </label>
                            <input
                                type="text"
                                id="categoryName"
                                required
                                value={newCategory.name}
                                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                placeholder="e.g., Security Awareness, Privacy, etc."
                            />
                        </div>
                        <div>
                            <label htmlFor="categoryDescription" className="block text-sm font-medium text-gray-700">
                                Description
                            </label>
                            <textarea
                                id="categoryDescription"
                                rows={3}
                                value={newCategory.description}
                                onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Brief description of this category..."
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading || !newCategory.name.trim()}
                            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-md"
                        >
                            {loading ? 'Creating...' : 'Create Category'}
                        </button>
                    </form>
                </div>
            </div>

            {/* Categories List */}
            <div className="bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                        Existing Categories ({categories.length})
                    </h3>
                    
                    {categories.length === 0 ? (
                        <p className="text-gray-500 text-center py-8">
                            No categories found. Create your first category above.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {categories.map((category) => (
                                <div key={category.id} className="border border-gray-200 rounded-lg p-4">
                                    {editingCategory && editingCategory.id === category.id ? (
                                        <form onSubmit={handleUpdateCategory} className="space-y-3">
                                            <input
                                                type="text"
                                                value={editingCategory.name}
                                                onChange={(e) => setEditingCategory({ 
                                                    ...editingCategory, 
                                                    name: e.target.value 
                                                })}
                                                className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                            />
                                            <textarea
                                                rows={2}
                                                value={editingCategory.description || ''}
                                                onChange={(e) => setEditingCategory({ 
                                                    ...editingCategory, 
                                                    description: e.target.value 
                                                })}
                                                className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                            />
                                            <div className="flex space-x-2">
                                                <button
                                                    type="submit"
                                                    disabled={loading}
                                                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm"
                                                >
                                                    Save
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setEditingCategory(null)}
                                                    className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded text-sm"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </form>
                                    ) : (
                                        <div className="flex justify-between items-start">
                                            <div className="flex-1">
                                                <h4 className="text-lg font-medium text-gray-900">{category.name}</h4>
                                                {category.description && (
                                                    <p className="text-gray-600 mt-1">{category.description}</p>
                                                )}
                                                <p className="text-sm text-gray-500 mt-2">
                                                    {category.questions?.length || 0} questions in this category
                                                </p>
                                            </div>
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={() => setEditingCategory(category)}
                                                    className="text-blue-600 hover:text-blue-800"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteCategory(category.id)}
                                                    className="text-red-600 hover:text-red-800"
                                                >
                                                    Delete
                                                </button>
                                            </div>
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

export default CategoryManagement;