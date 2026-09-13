import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import useFavorites from '../hooks/useFavorites';
import { fetchPropertyById } from '../api/client';
import './ListingsPage.css';

function FavoritesPage() {
    const { favorites } = useFavorites();
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        async function load() {
            setLoading(true);
            try {
                const results = await Promise.all(
                    favorites.map((id) => fetchPropertyById(id).catch(() => null))
                );
                if (active) {
                    setProperties(results.filter(Boolean));
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }
        load();
        return () => {
            active = false;
        };
    }, [favorites]);

    return (
        <div className="listing-page">
            <header className="listing-header">
                <h1 className="listing-title">Favorites</h1>
                <p className="listing-subtitle">{favorites.length} saved</p>
            </header>
            <div className="listing-toolbar">
                <Link to="/" className="favorites-link">← Back to search</Link>
            </div>
            {loading ? (
                <p>loading...</p>
            ) : properties.length === 0 ? (
                <div className="noresult">You haven't saved any properties yet.</div>
            ) : (
                <div className="property-grid">
                    {properties.map((property) => (
                        <PropertyCard key={property.L_ListingID} property={property} />
                    ))}
                </div>
            )}
        </div>
    );
}

export default FavoritesPage;
