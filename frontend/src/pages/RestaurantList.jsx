import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getRestaurants, setFilters } from '../store/slices/restaurantSlice';
import RestaurantCard from '../components/common/RestaurantCard';
import Map from '../components/common/Map';
import './RestaurantList.css';

const RestaurantList = () => {
  const [searchParams] = useSearchParams();
  const [showMap, setShowMap] = useState(true);
  const dispatch = useDispatch();
  const { restaurants, loading, total, page, pages, filters } = useSelector(
    (state) => state.restaurants
  );

  useEffect(() => {
    const params = {
      search: searchParams.get('search') || '',
      city: searchParams.get('city') || '',
      curbsidePickup: searchParams.get('curbsidePickup') === 'true',
      dineIn: searchParams.get('dineIn') === 'true',
      yelpDelivery: searchParams.get('yelpDelivery') === 'true',
      priceRange: searchParams.get('priceRange') || '',
      page: 1,
      limit: 10
    };

    dispatch(setFilters(params));
    dispatch(getRestaurants(params));
  }, [dispatch, searchParams]);

  const handleFilterChange = (filterName, value) => {
    const newFilters = { ...filters, [filterName]: value, page: 1 };
    dispatch(setFilters(newFilters));
    dispatch(getRestaurants(newFilters));
  };

  const handlePageChange = (newPage) => {
    const params = { ...filters, page: newPage };
    dispatch(getRestaurants(params));
  };

  return (
    <div className="restaurant-list-page">
      <div className="container">
        <div className="list-header">
          <h1>
            {filters.search
              ? `Results for "${filters.search}"`
              : 'All Restaurants'}
            {filters.city && ` in ${filters.city}`}
          </h1>
          <p className="results-count">{total} results</p>
        </div>

        <div className="list-content">
          {/* Filters Sidebar */}
          <aside className="filters-sidebar">
            <div className="filter-section">
              <h3>Suggested</h3>
              <label className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={filters.yelpDelivery}
                  onChange={(e) => handleFilterChange('yelpDelivery', e.target.checked)}
                />
                <span>Yelp Delivery</span>
              </label>
              <label className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={filters.curbsidePickup}
                  onChange={(e) => handleFilterChange('curbsidePickup', e.target.checked)}
                />
                <span>Curbside Pickup</span>
              </label>
              <label className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={filters.dineIn}
                  onChange={(e) => handleFilterChange('dineIn', e.target.checked)}
                />
                <span>Dine In</span>
              </label>
            </div>

            <div className="filter-section">
              <h3>Price</h3>
              <div className="price-filter">
                {['$', '$$', '$$$', '$$$$'].map((price) => (
                  <button
                    key={price}
                    className={`price-btn ${filters.priceRange === price ? 'active' : ''}`}
                    onClick={() =>
                      handleFilterChange('priceRange', filters.priceRange === price ? '' : price)
                    }
                  >
                    {price}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-section">
              <h3>Location</h3>
              <input
                type="text"
                className="form-control"
                placeholder="City"
                value={filters.city}
                onChange={(e) => handleFilterChange('city', e.target.value)}
              />
            </div>
          </aside>

          {/* Main Content */}
          <main className="list-main">
            {/* Map Toggle */}
            <div className="map-toggle">
              <button
                className={`toggle-btn ${showMap ? 'active' : ''}`}
                onClick={() => setShowMap(!showMap)}
              >
                {showMap ? 'Hide Map' : 'Show Map'}
              </button>
            </div>

            {/* Map */}
            {showMap && restaurants.length > 0 && (
              <div className="map-section">
                <Map restaurants={restaurants} height="300px" />
              </div>
            )}

            {/* Restaurant List */}
            {loading ? (
              <div className="loading-container">
                <div className="spinner"></div>
              </div>
            ) : (
              <>
                <div className="restaurants-list">
                  {restaurants.map((restaurant, index) => (
                    <div key={restaurant._id} className="restaurant-item">
                      <span className="item-number">{(page - 1) * 10 + index + 1}.</span>
                      <RestaurantCard restaurant={restaurant} />
                    </div>
                  ))}
                </div>

                {restaurants.length === 0 && (
                  <div className="no-results">
                    <h3>No restaurants found</h3>
                    <p>Try adjusting your search or filters</p>
                  </div>
                )}

                {/* Pagination */}
                {pages > 1 && (
                  <div className="pagination">
                    <button
                      className="page-btn"
                      disabled={page === 1}
                      onClick={() => handlePageChange(page - 1)}
                    >
                      ← Previous
                    </button>
                    <span className="page-info">
                      Page {page} of {pages}
                    </span>
                    <button
                      className="page-btn"
                      disabled={page === pages}
                      onClick={() => handlePageChange(page + 1)}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default RestaurantList;
