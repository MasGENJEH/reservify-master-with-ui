export default function Pagination({
  page,
  totalPages,
  totalRows,
  rowCount,
  rowsPerPage,
  onPageChange,
  noun = 'data'
}) {
  const firstRow = rowCount === 0 ? 0 : (page - 1) * rowsPerPage + 1;
  const lastRow = (page - 1) * rowsPerPage + rowCount;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-6 py-4">
      <p className="text-xs text-muted">
        Menampilkan {firstRow}-{lastRow} dari {totalRows} {noun}
      </p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Sebelumnya
        </button>
        <span className="text-xs text-muted">
          {page} dari {totalPages}
        </span>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Berikutnya
        </button>
      </div>
    </div>
  );
}
