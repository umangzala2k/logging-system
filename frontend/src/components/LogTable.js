import React, { useState } from 'react';

const LOGS_PER_PAGE = 20;

/**
 * A component for navigating between pages of logs.
 * It displays "Previous" and "Next" buttons and the current page number.
 *
 * @param {object} props - The component props.
 * @param {number} props.currentPage - The current active page.
 * @param {number} props.totalLogs - The total number of logs available.
 * @param {function} props.onPageChange - A function to call when the page is changed.
 * @returns {JSX.Element|null} The rendered pagination component, or null if there is only one page.
 */
const Pagination = ({ currentPage, totalLogs, onPageChange }) => {
    const totalPages = Math.ceil(totalLogs / LOGS_PER_PAGE);
    if (totalPages <= 1) return null;

    return (
        <div className="pagination">
            <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}>
                Previous
            </button>
            <span>Page {currentPage} of {totalPages}</span>
            <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages}>
                Next
            </button>
        </div>
    );
};


/**
 * A component that displays logs in a table format.
 * It also handles loading states and shows a message if no logs are found.
 *
 * @param {object} props - The component props.
 * @param {Array<object>} props.logs - The array of log objects to display.
 * @param {boolean} props.loading - A flag indicating if logs are currently being loaded.
 * @param {number} props.totalLogs - The total number of logs.
 * @param {function} props.onPageChange - A function to handle page changes.
 * @param {number} props.currentPage - The current page number.
 * @returns {JSX.Element} The rendered log table component.
 */
const LogTable = ({ logs, loading, totalLogs, onPageChange, currentPage }) => {
    if (loading) return (
        <div className="centered-message">
            <div className="loading-spinner"></div>
        </div>
    );
    if (!logs.length) return <div className="centered-message">No logs found.</div>;

    return (
        <div className="log-table-container">
            <table className="log-table">
                <thead>
                    <tr>
                        <th>Timestamp</th>
                        <th>Level</th>
                        <th>Service</th>
                        <th>Message</th>
                        <th>User ID</th>
                    </tr>
                </thead>
                <tbody>
                    {logs.map(log => (
                        <tr key={log.id} className={log.isNew ? 'new-log-entry' : ''}>
                            <td>{new Date(log.timestamp).toLocaleString()}</td>
                            <td>
                                <span className={`log-level-badge ${log.level.toLowerCase()}`}>{log.level}</span>
                            </td>
                            <td>{log.service}</td>
                            <td>{log.message}</td>
                            <td>{log.userId}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <Pagination 
                currentPage={currentPage}
                totalLogs={totalLogs}
                onPageChange={onPageChange}
            />
        </div>
    );
};

export default LogTable;
