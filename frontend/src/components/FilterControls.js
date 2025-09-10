import React from 'react';

const LEVELS = ['INFO', 'WARN', 'ERROR'];
const SERVICES = ['auth', 'payments', 'notifications'];

/**
 * A component that provides UI controls for filtering logs.
 * It includes filters for time range, log level, service, and a search input for messages.
 *
 * @param {object} props - The component props.
 * @param {object} props.filters - The current filter state.
 * @param {function} props.setFilters - A function to update the filter state.
 * @param {string} props.timeRange - The currently selected time range.
 * @param {function} props.onTimeRangeChange - A function to handle time range changes.
 * @returns {JSX.Element} The rendered filter controls component.
 */
const FilterControls = ({ filters, setFilters, timeRange, onTimeRangeChange }) => {

    /**
     * Handles changes to the log level filter.
     * Toggles the inclusion of a level in the filter state.
     * @param {string} level - The log level to toggle.
     */
    const handleLevelChange = (level) => {
        const newLevels = filters.level.includes(level)
            ? filters.level.filter(l => l !== level)
            : [...filters.level, level];
        setFilters(prev => ({ ...prev, level: newLevels }));
    };

    /**
     * Handles changes to the service filter.
     * @param {object} e - The event object from the select input.
     */
    const handleServiceChange = (e) => {
        setFilters(prev => ({ ...prev, service: e.target.value }));
    };

    /**
     * Handles changes to the search input.
     * @param {object} e - The event object from the text input.
     */
    const handleSearchChange = (e) => {
        setFilters(prev => ({ ...prev, q: e.target.value, userId: e.target.value }));
    };

    return (
        <div className="filter-controls">
            <div className="time-range-selector">
                <select value={timeRange} onChange={(e) => onTimeRangeChange(e.target.value)}>
                    <option value="1h">Last Hour</option>
                    <option value="24h">Last 24 Hours</option>
                    <option value="7d">Last 7 Days</option>
                    <option value="all">All Time</option>
                </select>
            </div>
            <div className="level-filters">
                {LEVELS.map(level => (
                    <button
                        key={level}
                        className={`level-toggle ${filters.level.includes(level) ? 'active' : ''} ${level.toLowerCase()}`}
                        onClick={() => handleLevelChange(level)}
                    >
                        {level}
                    </button>
                ))}
            </div>
            <div className="service-filter">
                <select value={filters.service} onChange={handleServiceChange}>
                    <option value="">All Services</option>
                    {SERVICES.map(service => (
                        <option key={service} value={service}>
                            {service.charAt(0).toUpperCase() + service.slice(1)}
                        </option>
                    ))}
                </select>
            </div>
            <div className="search-bar">
                <input
                    type="text"
                    placeholder="Search messages or User ID..."
                    value={filters.q}
                    onChange={handleSearchChange}
                />
            </div>
        </div>
    );
};

export default FilterControls;
