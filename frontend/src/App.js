import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import LogTable from './components/LogTable';
import FilterControls from './components/FilterControls';
import StatsDashboard from './components/StatsDashboard';
import { getLogs, getStats } from './services/logService';

/**
 * The main application component.
 * It orchestrates the fetching and display of logs, statistics, and filtering.
 * It also handles the WebSocket connection for real-time log updates.
 *
 * @returns {JSX.Element} The rendered App component.
 */
function App() {
    const [logs, setLogs] = useState([]);
    const [stats, setStats] = useState({ total_logs: 0, error_rate: 0, level_counts: {} });
    const [filters, setFilters] = useState({ level: [], service: '', q: '' });
    const [loading, setLoading] = useState(false);
    const [timeRange, setTimeRange] = useState('24h');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalLogs, setTotalLogs] = useState(0);
    const [isChartExpanded, setIsChartExpanded] = useState(false);

    /**
     * Fetches logs from the server based on the current filters and page.
     */
    const fetchLogs = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                ...filters,
                limit: 20,
                skip: (currentPage - 1) * 20,
            };
            const response = await getLogs(params);
            setLogs(response.data.logs);
            setTotalLogs(response.data.total);
        } catch (error) {
            console.error("Failed to fetch logs:", error);
        }
        setLoading(false);
    }, [filters, currentPage]);

    /**
     * Fetches log statistics from the server based on the selected time range.
     */
    const fetchStats = useCallback(async () => {
        try {
            const response = await getStats(timeRange);
            setStats(response.data);
        } catch (error) {
            console.error("Failed to fetch stats:", error);
        }
    }, [timeRange]);

    /**
     * Effect hook to fetch logs when the component mounts or filters change.
     */
    useEffect(() => {
        fetchLogs();
    }, [fetchLogs]);

    /**
     * Effect hook to fetch stats when the component mounts or the time range changes.
     */
    useEffect(() => {
        fetchStats();
    }, [fetchStats]);


    /**
     * Effect hook to establish and manage the WebSocket connection.
     * It handles incoming messages, updates the log state, and refreshes statistics.
     */
    useEffect(() => {
        const ws = new WebSocket(`ws://${window.location.hostname}:5001/api/ws`);

        ws.onopen = () => {
            console.log('WebSocket connected');
        };

        ws.onmessage = (event) => {
            const newLog = { ...JSON.parse(event.data), isNew: true };
            
            // Only add the new log if it matches the current filters
            const matchesLevel = !filters.level.length || filters.level.includes(newLog.level);
            const matchesService = !filters.service || filters.service === newLog.service;
            const matchesSearch = !filters.q || 
                newLog.message.toLowerCase().includes(filters.q.toLowerCase()) ||
                newLog.userId.toLowerCase().includes(filters.q.toLowerCase());

            if (matchesLevel && matchesService && matchesSearch) {
                setLogs(prevLogs => [newLog, ...prevLogs.slice(0, 19)]);
            }

            fetchStats(); // Refresh stats on new log

            setTimeout(() => {
                setLogs(prevLogs => prevLogs.map(log => ({ ...log, isNew: false })));
            }, 1000); // Animation duration
        };

        ws.onclose = () => {
            console.log('WebSocket disconnected');
        };

        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
        }

        return () => {
            ws.close();
        };
    }, [fetchStats, filters]);

    /**
     * Handles changes to the time range filter for statistics.
     * @param {string} newTimeRange - The new time range to set.
     */
    const handleTimeRangeChange = (newTimeRange) => {
        setTimeRange(newTimeRange);
    };

    /**
     * Handles page changes for log pagination.
     * @param {number} newPage - The new page number.
     */
    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    /**
     * Toggles the expanded view for the statistics chart.
     */
    const toggleChartExpanded = () => {
        setIsChartExpanded(prev => !prev);
    };

    // Render the component with either the expanded chart view or the default dashboard layout.
    if (isChartExpanded) {
        return (
            <div className="App" data-theme="light">
                <header className="App-header">
                    <h1>Real-Time Log Analyzer</h1>
                </header>
                <div className="expanded-chart-view">
                    <FilterControls 
                        filters={filters} 
                        setFilters={setFilters}
                        timeRange={timeRange}
                        onTimeRangeChange={handleTimeRangeChange}
                    />
                    <StatsDashboard
                        stats={stats}
                        filters={filters}
                        isChartExpanded={isChartExpanded}
                        onToggleChartExpand={toggleChartExpanded}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="App" data-theme="light">
            <header className="App-header">
                <h1>Real-Time Log Analyzer</h1>
            </header>
            <div className={'dashboard-layout'}>
                <aside className="stats-panel">
                    <StatsDashboard
                        stats={stats}
                        filters={filters}
                        isChartExpanded={isChartExpanded}
                        onToggleChartExpand={toggleChartExpanded}
                    />
                </aside>
                <main className="main-content">
                    <FilterControls 
                        filters={filters} 
                        setFilters={setFilters}
                        timeRange={timeRange}
                        onTimeRangeChange={handleTimeRangeChange}
                    />
                    <LogTable
                        logs={logs}
                        loading={loading}
                        totalLogs={totalLogs}
                        currentPage={currentPage}
                        onPageChange={handlePageChange}
                    />
                </main>
            </div>
        </div>
    );
}

export default App;
