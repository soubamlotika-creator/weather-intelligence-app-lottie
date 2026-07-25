import React, { useState, useEffect, useRef } from 'react';
import { Search, Clock, MapPin, X, Loader2, Trash2 } from 'lucide-react';
import { GeoResult } from '../types';

interface SearchAutocompleteProps {
  query: string;
  setQuery: (q: string) => void;
  loading: boolean;
  onSearchByName: (cityName: string) => void;
  onSelectLocation: (location: GeoResult) => void;
  recentSearches: string[];
  onClearRecentSearches: () => void;
}

export const SearchAutocomplete: React.FC<SearchAutocompleteProps> = ({
  query,
  setQuery,
  loading,
  onSearchByName,
  onSelectLocation,
  recentSearches,
  onClearRecentSearches,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<GeoResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const trimmedQuery = query.trim();

  // Debounce live autocomplete search API call when query length >= 2
  useEffect(() => {
    if (trimmedQuery.length < 2) {
      setSuggestions([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          trimmedQuery
        )}&count=5&language=en&format=json`;
        const res = await fetch(geoUrl);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.results || []);
        } else {
          setSuggestions([]);
        }
      } catch {
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [trimmedQuery]);

  // Click outside and Escape key handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (trimmedQuery) {
      onSearchByName(trimmedQuery);
      setIsOpen(false);
    }
  };

  const handleSelectRecent = (city: string) => {
    setQuery(city);
    onSearchByName(city);
    setIsOpen(false);
  };

  const handleSelectSuggestionItem = (location: GeoResult) => {
    setQuery(location.name);
    onSelectLocation(location);
    setIsOpen(false);
  };

  const handleClear = () => {
    setQuery('');
    setIsOpen(true);
  };

  // Determine whether to show dropdown
  const showRecent = trimmedQuery.length === 0 && recentSearches.length > 0;
  const showAutocomplete = trimmedQuery.length >= 2;
  const shouldDisplayDropdown = isOpen && (showRecent || showAutocomplete);

  return (
    <div ref={containerRef} className="relative w-full sm:w-80">
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search className="absolute left-3.5 text-zinc-500 w-4 h-4 pointer-events-none" />
        <input
          id="city-search-input"
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          placeholder="Search city (e.g. Tokyo, Paris)..."
          autoComplete="off"
          className="w-full pl-10 pr-20 py-2 text-xs font-mono bg-[#0A0A0A] border border-[#262626] rounded-md focus:outline-none focus:ring-1 focus:ring-[#DA7756] focus:border-[#DA7756] transition-all text-[#F5F0E8] placeholder-zinc-600"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-14 text-zinc-500 hover:text-zinc-200 p-1 rounded-md transition-colors cursor-pointer"
            title="Clear search input"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="absolute right-1.5 px-3 py-1 bg-[#DA7756] text-white text-xs font-bold rounded-sm hover:bg-[#c86343] transition-colors disabled:opacity-50 cursor-pointer uppercase tracking-wider font-mono"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Go'}
        </button>
      </form>

      {/* Search Suggestions Dropdown */}
      {shouldDisplayDropdown && (
        <div
          id="search-suggestions-dropdown"
          className="absolute top-full left-0 right-0 mt-2 z-50 bg-[#0A0A0A] border border-[#262626] rounded-md shadow-2xl overflow-hidden py-1 animate-in fade-in slide-in-from-top-2 duration-150"
        >
          {/* Mode 1: Recent Searches */}
          {showRecent && (
            <div>
              <div className="px-3 py-1.5 text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest flex items-center justify-between border-b border-[#262626]">
                <span>Recent Searches</span>
                <Clock className="w-3 h-3 text-[#DA7756]" />
              </div>
              <ul className="py-1">
                {recentSearches.map((city, idx) => (
                  <li key={`${city}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => handleSelectRecent(city)}
                      className="w-full text-left px-3.5 py-2 hover:bg-[#181818] transition-colors flex items-center gap-2.5 text-xs text-zinc-300 hover:text-[#F5F0E8] cursor-pointer group"
                    >
                      <Clock className="w-3.5 h-3.5 text-zinc-500 group-hover:text-[#DA7756] transition-colors shrink-0" />
                      <span className="font-medium truncate">{city}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="border-t border-[#262626] pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClearRecentSearches();
                    setIsOpen(false);
                  }}
                  className="w-full px-3.5 py-1.5 text-[11px] font-mono text-zinc-500 hover:text-[#DA7756] hover:bg-[#141414] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>CLEAR RECENT SEARCHES</span>
                </button>
              </div>
            </div>
          )}

          {/* Mode 2: Live Autocomplete */}
          {showAutocomplete && (
            <div>
              <div className="px-3 py-1.5 text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest flex items-center justify-between border-b border-[#262626]">
                <span>Matching Cities</span>
                {isSearching && <Loader2 className="w-3 h-3 text-[#DA7756] animate-spin" />}
              </div>

              {isSearching && suggestions.length === 0 ? (
                <div className="px-3.5 py-3 text-xs text-zinc-500 font-mono flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 text-[#DA7756] animate-spin" />
                  <span>Searching cities...</span>
                </div>
              ) : !isSearching && suggestions.length === 0 ? (
                <div className="px-3.5 py-3 text-xs text-zinc-500 font-mono">
                  No matching cities found.
                </div>
              ) : (
                <ul className="py-1">
                  {suggestions.map((loc) => {
                    const regionCountry = [loc.admin1, loc.country].filter(Boolean).join(', ');
                    return (
                      <li key={loc.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectSuggestionItem(loc)}
                          className="w-full text-left px-3.5 py-2 hover:bg-[#181818] transition-colors flex items-start gap-2.5 cursor-pointer group"
                        >
                          <MapPin className="w-4 h-4 text-[#DA7756] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-[#F5F0E8] truncate">
                              {loc.name}
                            </p>
                            {regionCountry && (
                              <p className="text-[11px] text-zinc-500 truncate">
                                {regionCountry}
                              </p>
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
