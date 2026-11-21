import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Pagination } from '../common/Pagination';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  sortable?: boolean;
  align?: 'left' | 'right' | 'center';
  sortValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
  width?: string;
  hideOnTablet?: boolean;
}

interface DataTableProps<T> {
  rows: T[];
  columns: DataTableColumn<T>[];
  getRowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  pageSize?: number;
  emptyState?: React.ReactNode;
  renderMobileCard?: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  rows,
  columns,
  getRowKey,
  onRowClick,
  pageSize = 8,
  emptyState,
  renderMobileCard,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);

  const handleSort = (col: DataTableColumn<T>) => {
    if (!col.sortable) return;
    if (sortKey === col.key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(col.key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const sortedRows = useMemo(() => {
    if (!sortKey) return rows;
    const col = columns.find((c) => c.key === sortKey);
    if (!col) return rows;
    return [...rows].sort((a, b) => {
      const av = col.sortValue
        ? col.sortValue(a)
        : String((a as Record<string, unknown>)[col.key] ?? '');
      const bv = col.sortValue
        ? col.sortValue(b)
        : String((b as Record<string, unknown>)[col.key] ?? '');
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }, [rows, columns, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visibleRows = sortedRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  if (rows.length === 0 && emptyState) {
    return <>{emptyState}</>;
  }

  return (
    <div className="min-w-0">
      {/* Mobile Card View (< 768px) when renderMobileCard is provided */}
      {renderMobileCard && (
        <div className="md:hidden space-y-3">
          {visibleRows.map((row) => (
            <div key={getRowKey(row)}>{renderMobileCard(row)}</div>
          ))}
          {sortedRows.length > pageSize && (
            <div className="bg-white border border-[#E3E9DD] rounded-[14px] overflow-hidden">
              <Pagination
                page={safePage}
                pageSize={pageSize}
                total={sortedRows.length}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>
      )}

      {/* Tablet & Desktop Table View */}
      <div
        className={`${
          renderMobileCard ? 'hidden md:block' : 'block'
        } bg-white border border-[#E3E9DD] rounded-[14px] overflow-hidden`}
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-[#FAFBF7] border-b border-[#E3E9DD]">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    style={{ width: col.width }}
                    className={`px-4 py-3 text-[12px] font-semibold text-[#5E5E61] whitespace-nowrap ${
                      col.hideOnTablet ? 'hidden lg:table-cell' : ''
                    } ${
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                    }`}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col)}
                        className="inline-flex items-center gap-1 hover:text-[#08482D] transition-colors"
                      >
                        <span>{col.header}</span>
                        {sortKey === col.key ? (
                          sortDir === 'asc' ? (
                            <ArrowUp className="w-3.5 h-3.5 text-[#08482D]" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 text-[#08482D]" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3.5 h-3.5 opacity-45" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E9DD]">
              {visibleRows.map((row) => (
                <tr
                  key={getRowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`transition-colors ${
                    onRowClick ? 'cursor-pointer hover:bg-[#F7FAF2]' : 'hover:bg-[#FAFBF7]'
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3.5 text-[13.5px] text-[#101410] align-middle ${
                        col.hideOnTablet ? 'hidden lg:table-cell' : ''
                      } ${
                        col.align === 'right'
                          ? 'text-right'
                          : col.align === 'center'
                          ? 'text-center'
                          : 'text-left'
                      }`}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {sortedRows.length > pageSize && (
          <Pagination
            page={safePage}
            pageSize={pageSize}
            total={sortedRows.length}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
}
