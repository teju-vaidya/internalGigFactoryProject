import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, RefreshCw, Filter, SortAsc, LayoutGrid, LayoutList, UserPlus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../utils/api';
import { Pagination, PageSizeSelector } from '../../components/AdminShared';
import { FulltimeRequestTable } from '../../components/Admin/FulltimeRequestTable';
import { FulltimeRequestCard } from '../../components/Admin/FulltimeRequestCard';
import { FulltimeRequestModal } from '../../components/Admin/FulltimeRequestModal';
import { AddFulltimeRequestModal } from '../../components/Admin/AddFulltimeRequestModal';
import { INTERESTED_OPTIONS, SOURCE_OPTIONS } from '../../utils/fulltimeConfig';

export default function AdminFulltimeRequests() {
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(() => localStorage.getItem('fulltime_request_status_filter') || '');
  const [source, setSource] = useState(() => localStorage.getItem('fulltime_request_source_filter') || '');
  const [interestedIn, setInterestedIn] = useState('');
  const [sort, setSort] = useState(() => localStorage.getItem('fulltime_request_sort') || 'newest');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(() => Number(localStorage.getItem('admin_fulltime_requests_limit')) || 10);
  const [viewMode, setViewMode] = useState(() => localStorage.getItem('admin_fulltime_view_mode') || 'list');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [openedParamId, setOpenedParamId] = useState(null);

  // Debounced search
  const [dSearch, setDSearch] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setDSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    localStorage.setItem('fulltime_request_status_filter', status);
  }, [status]);

  useEffect(() => {
    localStorage.setItem('fulltime_request_source_filter', source);
  }, [source]);

  useEffect(() => {
    localStorage.setItem('fulltime_request_sort', sort);
  }, [sort]);

  useEffect(() => {
    localStorage.setItem('admin_fulltime_view_mode', viewMode);
  }, [viewMode]);

  useEffect(() => {
    localStorage.setItem('admin_fulltime_requests_limit', limit);
  }, [limit]);

  useEffect(() => {
    setPage(1);
  }, [dSearch, status, source, sort, limit, interestedIn]);

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['admin-fulltime-requests', page, limit, dSearch, status, source, sort, interestedIn],
    queryFn: () => {
      const params = new URLSearchParams({ page, limit, sort });
      if (dSearch) params.set('search', dSearch);
      if (status) params.set('status', status);
      if (source) params.set('source', source);
      if (interestedIn) params.set('interested_in', interestedIn);
      return api.get(`/fulltime-requests?${params}`);
    },
    keepPreviousData: true,
  });

  const requests = data?.requests || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  // Deep linking: auto-open request modal when ?id= is present in URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const reqId = params.get('id');
    if (!reqId || reqId === openedParamId) return;

    if (requests && requests.length > 0) {
      const match = requests.find((r) => r.id === reqId || String(r.id) === String(reqId));
      if (match) {
        setSelectedRequest(match);
        setOpenedParamId(reqId);
        return;
      }
    }

    // Direct lookup if not found in current page
    api
      .get(`/fulltime-requests/${reqId}`)
      .then((res) => {
        if (res?.data || res?.request) {
          setSelectedRequest(res.data || res.request);
          setOpenedParamId(reqId);
        }
      })
      .catch(() => {});
  }, [location.search, requests, openedParamId]);

  const filterBtnClass =
    'bg-[#0c0c0e] border border-[#23232a] text-gray-500 rounded-[6px] px-[14px] py-[7px] text-[0.8rem] cursor-pointer transition-colors duration-100';
  const filterBtnActiveClass = 'bg-[#70d64d] text-black border-[#70d64d] font-bold';
  const selectClass =
    'bg-[#0c0c0e] border border-[#23232a] text-white rounded-[6px] px-[12px] py-[7px] text-[0.8rem] outline-none cursor-pointer';

  return (
    <div className="flex flex-col gap-[20px]">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-[12px]">
        <div>
          <h2 className="text-white font-extrabold text-[1.4rem] m-0">Full-Time Career Requests</h2>
          <p className="text-gray-500 text-[0.82rem] m-0 mt-[4px]">
            {isLoading ? 'Loading…' : `${total} candidate requests (official website & manual entries)`}
          </p>
        </div>
        <div className="flex items-center gap-[8px] flex-wrap">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-[#70d64d] hover:bg-[#5dbd3d] border border-[#70d64d] text-black font-bold rounded-[6px] px-[14px] py-[7px] text-[0.8rem] cursor-pointer transition-colors duration-150 flex items-center gap-[6px]"
          >
            <UserPlus size={14} /> Add Manual Entry
          </button>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className={`${filterBtnClass} flex items-center gap-[6px] ${isFetching ? 'opacity-50' : 'opacity-100'}`}
          >
            <RefreshCw size={13} className={isFetching ? 'spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-[10px] flex-wrap items-center">
        {/* Search */}
        <div className="relative flex-1 min-w-[220px]">
          <Search size={14} className="absolute left-[12px] top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by candidate name, email, phone, or source…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0c0c0e] border border-[#23232a] rounded-[6px] text-white text-[0.85rem] pl-[36px] pr-[12px] py-[9px] outline-none box-border"
          />
        </div>

        {/* Status filters */}
        <div className="flex gap-[5px] items-center flex-wrap">
          <Filter size={12} color="#6b7280" />
          {[
            ['', 'All'],
            ['pending', 'Pending'],
            ['reviewed', 'Reviewed'],
            ['shortlisted', 'Shortlisted'],
            ['rejected', 'Rejected'],
          ].map(([v, l]) => (
            <button
              key={v}
              onClick={() => setStatus(v)}
              className={`${filterBtnClass} ${status === v ? filterBtnActiveClass : ''}`}
            >
              {l}
            </button>
          ))}
        </div>

        {/* Source filter */}
        <select
          value={source}
          onChange={(e) => setSource(e.target.value)}
          className={selectClass}
          title="Filter by Source"
        >
          <option value="">All Sources</option>
          {SOURCE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        {/* Interested In filter */}
        <select
          value={interestedIn}
          onChange={(e) => setInterestedIn(e.target.value)}
          className={selectClass}
          title="Filter by Area of Interest"
        >
          <option value="">All Areas</option>
          {INTERESTED_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>{opt === 'other' ? 'Other' : opt}</option>
          ))}
        </select>

        {/* Sort */}
        <div className="flex items-center gap-[6px]">
          <SortAsc size={13} color="#6b7280" />
          <select value={sort} onChange={(e) => setSort(e.target.value)} className={selectClass}>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name_asc">Name A→Z</option>
            <option value="name_desc">Name Z→A</option>
          </select>
        </div>

        {/* View Layout Toggle */}
        <div className="flex border border-[#23232a] rounded-[6px] overflow-hidden">
          <button
            onClick={() => setViewMode('list')}
            className={`border-none px-[10px] py-[7px] cursor-pointer flex items-center justify-center transition-colors duration-200 ${
              viewMode === 'list' ? 'bg-[#70d64d] text-black' : 'bg-[#0c0c0e] text-[#8a8a8a]'
            }`}
            title="List View"
          >
            <LayoutList size={16} />
          </button>
          <button
            onClick={() => setViewMode('card')}
            className={`border-none px-[10px] py-[7px] cursor-pointer flex items-center justify-center transition-colors duration-200 ${
              viewMode === 'card' ? 'bg-[#70d64d] text-black' : 'bg-[#0c0c0e] text-[#8a8a8a]'
            }`}
            title="Card View"
          >
            <LayoutGrid size={16} />
          </button>
        </div>
      </div>

      {/* Main Listing View */}
      {viewMode === 'list' ? (
        <FulltimeRequestTable
          requests={requests}
          isLoading={isLoading}
          onSelectRequest={(req) => setSelectedRequest(req)}
        />
      ) : (
        <FulltimeRequestCard
          requests={requests}
          isLoading={isLoading}
          onSelectRequest={(req) => setSelectedRequest(req)}
        />
      )}

      {/* Detail Modal */}
      {selectedRequest && (
        <FulltimeRequestModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
        />
      )}

      {/* Manual Entry Modal */}
      <AddFulltimeRequestModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />

      {/* Pagination Footer */}
      <div className="bg-[#121215] border border-[#23232a] rounded-[10px] px-[24px] py-[16px] flex justify-between items-center flex-wrap gap-[12px]">
        <span className="text-gray-500 text-[0.8rem]">
          {isLoading ? '…' : `Page ${page} of ${totalPages} · ${total} total`}
        </span>
        <PageSizeSelector limit={limit} onChangeLimit={setLimit} total={total} isLoading={isLoading} />
        <Pagination page={page} totalPages={totalPages} onPage={setPage} />
      </div>
    </div>
  );
}
