import { useState } from 'react';
import { FiChevronLeft, FiChevronRight, FiSearch } from 'react-icons/fi';

const DataTable = ({
  columns,
  data,
  loading = false,
  pagination = null,
  onPageChange,
  searchable = false,
  onSearch,
  emptyMessage = 'No data available'
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    if (onSearch) onSearch(value);
  };

  // 🔥 Loading State
  if (loading) {
    return (
      <div className="bg-[#020617] border border-gray-800 rounded-xl p-8 flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-gray-400 text-sm">Loading data...</p>
      </div>
    );
  }

  return (
    <div className="bg-[#020617] border border-gray-800 rounded-xl overflow-hidden">

      {/* 🔍 Search */}
      {searchable && (
        <div className="p-4 border-b border-gray-800">
          <div className="relative max-w-sm">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearch}
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 rounded-lg
                bg-[#020617] border border-gray-700
                text-sm text-gray-200
                focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      )}

      {/* 📊 Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">

          {/* Header */}
          <thead className="bg-[#020617] border-b border-gray-800 text-gray-400 text-xs uppercase">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  style={{ width: column.width }}
                  className="px-4 py-3 text-left font-medium"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>

          {/* Body */}
          <tbody className="divide-y divide-gray-800">

            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-12 text-center">

                  {/* Empty State */}
                  <div className="flex flex-col items-center gap-2 text-gray-500">
                    <p className="text-sm">{emptyMessage}</p>
                  </div>

                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => (
                <tr
                  key={row.id || rowIndex}
                  className="hover:bg-gray-800/40 transition"
                >
                  {columns.map((column) => (
                    <td key={column.key} className="px-4 py-3 text-gray-300">
                      {column.render
                        ? column.render(row[column.key], row)
                        : row[column.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}

          </tbody>
        </table>
      </div>

      {/* 🔢 Pagination */}
      {pagination && (
        <div className="px-4 py-3 border-t border-gray-800 flex flex-col sm:flex-row gap-3 sm:items-center justify-between text-sm">

          {/* Info */}
          <div className="text-gray-400">
            Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
            {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
            {pagination.total} results
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">

            {/* Prev */}
            <button
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-40"
            >
              <FiChevronLeft />
            </button>

            {/* Pages */}
            {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
              const pageNum = i + 1;
              return (
                <button
                  key={pageNum}
                  onClick={() => onPageChange(pageNum)}
                  className={`px-3 py-1 rounded-lg text-sm ${
                    pagination.page === pageNum
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            {/* Next */}
            <button
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-40"
            >
              <FiChevronRight />
            </button>

          </div>
        </div>
      )}

    </div>
  );
};

export default DataTable;