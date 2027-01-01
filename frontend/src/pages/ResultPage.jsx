import React from "react";
import { useLocation, Link } from "react-router-dom";
import { FaSearch } from "react-icons/fa";
import StatusBadge from "../components/ui/StatusBadge";
import EmptyState from "../components/ui/EmptyState";

function ResultPage() {
  const location = useLocation();
  const searchResult = location.state?.searchResult || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="lms-page-title">Search Results</h1>
          <p className="lms-page-subtitle">
            {searchResult.length} matching book{searchResult.length === 1 ? "" : "s"} found.
          </p>
        </div>
        <Link to="/Services" className="lms-btn-secondary">
          New Search
        </Link>
      </div>

      {searchResult.length === 0 ? (
        <EmptyState
          icon={FaSearch}
          title="No search results"
          description="Try searching with different keywords in the Borrow Book catalog."
          action={
            <Link to="/Services" className="lms-btn-primary">
              Browse Catalog
            </Link>
          }
        />
      ) : (
        <div className="lms-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">#</th>
                  <th className="px-4 py-3.5">Book ID</th>
                  <th className="px-4 py-3.5">Title</th>
                  <th className="px-4 py-3.5">Author</th>
                  <th className="px-4 py-3.5">Publisher</th>
                  <th className="px-4 py-3.5">ISBN</th>
                  <th className="px-4 py-3.5">Year</th>
                  <th className="px-4 py-3.5">Count</th>
                  <th className="px-4 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {searchResult.map((book, index) => (
                  <tr key={book.book_id || index} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-400">{index + 1}</td>
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-700">{book.book_id}</td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">{book.title}</td>
                    <td className="px-4 py-3.5 text-slate-600">{book.author}</td>
                    <td className="px-4 py-3.5 text-slate-600">{book.publisher}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-600">{book.isbn}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-600">{book.year}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-700">{book.book_count}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={book.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResultPage;
