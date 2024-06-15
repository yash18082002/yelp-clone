import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getMyDishes, createDish, updateDish, deleteDish } from '../../store/slices/dishSlice';
import './MenuManagement.css';

const MenuManagement = () => {
  const dispatch = useDispatch();
  const { dishes, loading } = useSelector((state) => state.dishes);
  const [showForm, setShowForm] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Main Course',
    mainIngredients: ''
  });
  const [imageFile, setImageFile] = useState(null);

  const categories = ['Appetizer', 'Salads', 'Main Course', 'Desserts', 'Beverages'];

  useEffect(() => {
    dispatch(getMyDishes());
  }, [dispatch]);

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: 'Main Course',
      mainIngredients: ''
    });
    setImageFile(null);
    setEditingDish(null);
    setShowForm(false);
  };

  const handleEdit = (dish) => {
    setEditingDish(dish);
    setFormData({
      name: dish.name,
      description: dish.description || '',
      price: dish.price.toString(),
      category: dish.category || 'Main Course',
      mainIngredients: dish.mainIngredients || ''
    });
    setShowForm(true);
  };

  const handleDelete = (dishId) => {
    if (window.confirm('Are you sure you want to delete this dish?')) {
      dispatch(deleteDish(dishId));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const formDataObj = new FormData();
    formDataObj.append('name', formData.name);
    formDataObj.append('description', formData.description);
    formDataObj.append('price', formData.price);
    formDataObj.append('category', formData.category);
    formDataObj.append('mainIngredients', formData.mainIngredients);
    
    if (imageFile) {
      formDataObj.append('images', imageFile);
    }

    if (editingDish) {
      dispatch(updateDish({ id: editingDish._id, formData: formDataObj }));
    } else {
      dispatch(createDish(formDataObj));
    }

    resetForm();
  };

  const groupedDishes = dishes.reduce((acc, dish) => {
    const category = dish.category || 'Other';
    if (!acc[category]) acc[category] = [];
    acc[category].push(dish);
    return acc;
  }, {});

  return (
    <div className="menu-management-page">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Menu Management</h1>
            <p>{dishes.length} items</p>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancel' : '+ Add Dish'}
          </button>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="dish-form-card">
            <h2>{editingDish ? 'Edit Dish' : 'Add New Dish'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Dish Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    className="form-control"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Main Ingredients</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., Chicken, Rice, Vegetables"
                    value={formData.mainIngredients}
                    onChange={(e) => setFormData({ ...formData, mainIngredients: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Dish Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files[0])}
                  className="form-control"
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  {editingDish ? 'Update Dish' : 'Add Dish'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Menu Items */}
        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
          </div>
        ) : dishes.length === 0 ? (
          <div className="no-items-card">
            <div className="no-items-icon">🍽️</div>
            <h2>No menu items yet</h2>
            <p>Start adding dishes to your menu</p>
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>
              Add Your First Dish
            </button>
          </div>
        ) : (
          <div className="menu-categories">
            {Object.entries(groupedDishes).map(([category, categoryDishes]) => (
              <div key={category} className="menu-category">
                <h2 className="category-title">{category}</h2>
                <div className="dishes-list">
                  {categoryDishes.map((dish) => (
                    <div key={dish._id} className="dish-item">
                      <div className="dish-image">
                        {dish.images?.[0] ? (
                          <img src={`/uploads/${dish.images[0]}`} alt={dish.name} />
                        ) : (
                          <div className="placeholder">🍽️</div>
                        )}
                      </div>
                      <div className="dish-details">
                        <h3>{dish.name}</h3>
                        <p className="description">{dish.description}</p>
                        <p className="ingredients">{dish.mainIngredients}</p>
                      </div>
                      <div className="dish-price">
                        ${dish.price?.toFixed(2)}
                      </div>
                      <div className="dish-actions">
                        <button
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleEdit(dish)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => handleDelete(dish._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuManagement;
