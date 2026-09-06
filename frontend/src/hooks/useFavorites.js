import { useState, useEffect } from 'react';

const STORAGE_KEY = 'idx_favorites';
const listeners = new Set();

function readFavorites() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

function writeFavorites(next) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {}
    listeners.forEach((fn) => fn(next));
}

function useFavorites() {
    const [favorites, setFavorites] = useState(readFavorites);

    useEffect(() => {
        const listener = (next) => setFavorites(next);
        listeners.add(listener);
        return () => listeners.delete(listener);
    }, []);

    function toggleFavorite(id) {
        const current = readFavorites();
        const next = current.includes(id)
            ? current.filter((item) => item !== id)
            : [...current, id];
        writeFavorites(next);
    }

    function isFavorite(id) {
        return favorites.includes(id);
    }

    return { favorites, toggleFavorite, isFavorite };
}

export default useFavorites;
