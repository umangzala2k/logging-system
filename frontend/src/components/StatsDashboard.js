import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

/**
 * A component that displays statistics about the logs.
 * It includes stat cards for total logs and error rate, and a bar chart showing log counts by level.
 * The chart can be expanded to a larger view.
 *
 * @param {object} props - The component props.
 * @param {object} props.stats - An object containing the log statistics.
 * @param {object} props.filters - The current filter state, used to determine which log levels to display in the chart.
 * @param {boolean} props.isChartExpanded - A flag indicating if the chart is in its expanded view.
 * @param {function} props.onToggleChartExpand - A function to toggle the expanded chart view.
 * @returns {JSX.Element} The rendered stats dashboard component.
 */
const StatsDashboard = ({ stats, filters, isChartExpanded, onToggleChartExpand }) => {
    const { total_logs, error_rate, level_counts } = stats;

    /**
     * Determines the color class for the error rate based on its value.
     * @returns {string} The CSS class name ('error', 'warn', or 'success').
     */
    const getErrorRateColor = () => {
        if (error_rate > 10) return 'error';
        if (error_rate > 5) return 'warn';
        return 'success';
    };

    // Determine which log levels are active based on the filters.
    const activeLevels = filters.level.length > 0 ? filters.level : ['INFO', 'WARN', 'ERROR'];

    // Data for the bar chart.
    const chartData = {
        labels: activeLevels,
        datasets: [
            {
                label: 'Log Count',
                data: activeLevels.map(level => level_counts?.[level] || 0),
                backgroundColor: activeLevels.map(level => {
                    if (level === 'INFO') return 'rgba(59, 130, 246, 0.8)';
                    if (level === 'WARN') return 'rgba(245, 158, 11, 0.8)';
                    if (level === 'ERROR') return 'rgba(239, 68, 68, 0.8)';
                    return 'rgba(201, 203, 207, 0.8)';
                }),
                borderColor: activeLevels.map(level => {
                    if (level === 'INFO') return '#3b82f6';
                    if (level === 'WARN') return '#f59e0b';
                    if (level === 'ERROR') return '#ef4444';
                    return '#c9cbcf';
                }),
                borderWidth: 1,
                maxBarThickness: 200, // Add this to constrain bar width
            },
        ],
    };

    // Configuration options for the bar chart.
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
        },
        scales: {
            x: {
                ticks: {
                    color: 'var(--text-color)',
                },
                grid: {
                    display: false,
                },
            },
            y: {
                ticks: {
                    color: 'var(--text-color)',
                },
                grid: {
                    color: 'var(--border-color)',
                },
            },
        },
    };

    return (
        <div className="stats-dashboard">
            {!isChartExpanded && (
                <>
                    
                    <div className="stat-card">
                        <span className="stat-title">Total Logs</span>
                        <span className="stat-value">{total_logs.toLocaleString()}</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-title">Error Rate</span>
                        <span className={`stat-value ${getErrorRateColor()}`}>{error_rate}%</span>
                    </div>
                </>
            )}
            <div className="stat-card chart-card">
                <div className="chart-header">
                    <span className="stat-title">Logs by Level</span>
                    <button onClick={onToggleChartExpand} className="expand-chart-btn">
                        {isChartExpanded ? 'Collapse' : 'Expand'}
                    </button>
                </div>
                <div className="chart-container">
                    <Bar options={chartOptions} data={chartData} />
                </div>
            </div>
        </div>
    );
};

export default StatsDashboard;
