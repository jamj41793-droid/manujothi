import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Download,
  Search,
  Eye,
  Mail,
  FileText,
  AlertCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import axios from 'axios';

interface Rsvp {
  id: string;
  reference_number: string;
  full_name: string;
  contact_number: string;
  email: string;
  event_id: string;
  event_name: string;
  event_date: string;
  event_location: string;
  number_of_members: number;
  arrival_date: string;
  arrival_time: string;
  departure_date: string;
  status: 'pending' | 'approved' | 'rejected' | 'info_requested' | 'withdrawn';
  admin_note: string | null;
  travel_proof_urls: string[];
  travel_proof_filenames: string[];
  submitted_at: string;
  reviewed_at: string | null;
  notes: string;
}

interface Statistics {
  event_id: string;
  event_name: string;
  event_date: string;
  event_location: string;
  total_rsvps: string;
  total_attendees: string;
  pending_count: string;
  approved_count: string;
  rejected_count: string;
  info_requested_count: string;
  withdrawn_count: string;
}

const EventRsvps: React.FC = () => {
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [filteredRsvps, setFilteredRsvps] = useState<Rsvp[]>([]);
  const [statistics, setStatistics] = useState<Statistics[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRsvp, setSelectedRsvp] = useState<Rsvp | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [auditLog, setAuditLog] = useState<any[]>([]);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [eventFilter, setEventFilter] = useState<string>('all');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;

  // Admin action
  const [adminNote, setAdminNote] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchRsvps();
    fetchStatistics();
  }, [currentPage, statusFilter, eventFilter]);

  useEffect(() => {
    filterRsvps();
  }, [searchQuery, rsvps]);

  const getToken = () => {
    const authToken = localStorage.getItem('authToken');
    console.log('🔍 [EventRsvps] authToken from localStorage:', authToken);

    if (authToken) {
      try {
        // Try to parse as JSON first
        const tokenData = JSON.parse(authToken);
        console.log('✅ [EventRsvps] Parsed token data:', tokenData);

        if (tokenData.token) {
          console.log('✅ [EventRsvps] Found token in JSON:', tokenData.token.substring(0, 20) + '...');
          return tokenData.token;
        }
      } catch (e) {
        console.warn('⚠️ [EventRsvps] Failed to parse authToken as JSON, treating as plain string');
        // If it's not JSON, it might be a plain token string (old format)
        if (authToken.startsWith('eyJ')) {
          console.log('✅ [EventRsvps] Using authToken as plain JWT:', authToken.substring(0, 20) + '...');
          return authToken;
        }
      }
    }

    const plainToken = localStorage.getItem('token');
    if (plainToken) {
      console.log('✅ [EventRsvps] Found plain token:', plainToken.substring(0, 20) + '...');
      return plainToken;
    }

    console.error('❌ [EventRsvps] No valid token found in localStorage');
    return null;
  };

  const fetchRsvps = async () => {
    try {
      setLoading(true);
      const token = getToken();

      console.log('📡 [fetchRsvps] About to call API with token:', token ? (token.substring(0, 20) + '...') : 'null');

      if (!token) {
        console.error('❌ [fetchRsvps] No token available, cannot fetch RSVPs');
        alert('Authentication error: Please logout and login again');
        return;
      }

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
      });

      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (eventFilter !== 'all') params.append('event_id', eventFilter);

      const url = `http://localhost:3001/api/admin/rsvp?${params.toString()}`;
      console.log('📡 [fetchRsvps] Calling:', url);

      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log('✅ [fetchRsvps] Success! Received', response.data.data?.length || 0, 'RSVPs');
      setRsvps(response.data.data || []);
      setFilteredRsvps(response.data.data || []);
      setTotalPages(response.data.pagination?.totalPages || 1);
    } catch (error: any) {
      console.error('❌ [fetchRsvps] Error:', error);
      console.error('❌ [fetchRsvps] Response:', error.response?.data);
      console.error('❌ [fetchRsvps] Status:', error.response?.status);

      if (error.response?.status === 401) {
        alert('Session expired. Please logout and login again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const token = getToken();
      const response = await axios.get(
        'http://localhost:3001/api/admin/rsvp/statistics',
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setStatistics(response.data.data || []);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const fetchAuditLog = async (rsvpId: string) => {
    try {
      const token = getToken();
      const response = await axios.get(
        `http://localhost:3001/api/admin/rsvp/${rsvpId}/audit-log`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setAuditLog(response.data.data || []);
    } catch (error) {
      console.error('Error fetching audit log:', error);
    }
  };

  const filterRsvps = () => {
    if (!searchQuery) {
      setFilteredRsvps(rsvps);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = rsvps.filter(rsvp =>
      rsvp.reference_number.toLowerCase().includes(query) ||
      rsvp.full_name.toLowerCase().includes(query) ||
      rsvp.email.toLowerCase().includes(query) ||
      rsvp.contact_number.includes(query)
    );
    setFilteredRsvps(filtered);
  };

  const handleViewDetails = async (rsvp: Rsvp) => {
    setSelectedRsvp(rsvp);
    setAdminNote(rsvp.admin_note || '');
    setShowDetailModal(true);
    await fetchAuditLog(rsvp.id);
  };

  const handleApprove = async () => {
    if (!selectedRsvp) return;

    setActionLoading(true);
    try {
      const token = getToken();
      await axios.post(
        `http://localhost:3001/api/admin/rsvp/${selectedRsvp.id}/approve`,
        { admin_note: adminNote },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert('RSVP approved successfully!');
      setShowDetailModal(false);
      fetchRsvps();
      fetchStatistics();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to approve RSVP');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedRsvp) return;

    if (!adminNote.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    setActionLoading(true);
    try {
      const token = getToken();
      await axios.post(
        `http://localhost:3001/api/admin/rsvp/${selectedRsvp.id}/reject`,
        { admin_note: adminNote },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert('RSVP rejected successfully!');
      setShowDetailModal(false);
      fetchRsvps();
      fetchStatistics();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to reject RSVP');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRequestInfo = async () => {
    if (!selectedRsvp) return;

    if (!adminNote.trim()) {
      alert('Please provide details about what information is needed');
      return;
    }

    setActionLoading(true);
    try {
      const token = getToken();
      await axios.post(
        `http://localhost:3001/api/admin/rsvp/${selectedRsvp.id}/request-info`,
        { admin_note: adminNote },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert('Information request sent successfully!');
      setShowDetailModal(false);
      fetchRsvps();
      fetchStatistics();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to request information');
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const token = getToken();
      const response = await axios.get(
        'http://localhost:3001/api/admin/rsvp/export',
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `rsvps-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error exporting CSV:', error);
      alert('Failed to export CSV');
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      info_requested: 'bg-blue-100 text-blue-800',
      withdrawn: 'bg-gray-100 text-gray-800'
    };

    const icons = {
      pending: <Clock className="w-4 h-4" />,
      approved: <CheckCircle className="w-4 h-4" />,
      rejected: <XCircle className="w-4 h-4" />,
      info_requested: <AlertCircle className="w-4 h-4" />,
      withdrawn: <XCircle className="w-4 h-4" />
    };

    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {icons[status as keyof typeof icons]}
        {status.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Times New Roman, serif' }}>
          Event RSVP Management
        </h1>
        <p className="text-gray-600">Manage event arrival requests and RSVPs</p>
      </div>

      {/* Statistics Cards - All data from backend */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {statistics.map((stat, index) => (
          <div key={`${stat.event_id}-${index}`} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900" style={{ fontFamily: 'Times New Roman, serif' }}>
                  {stat.event_name}
                </h3>
                <p className="text-xs text-gray-500">{stat.event_location}</p>
              </div>
              <Calendar className="w-6 h-6 text-orange-500" />
            </div>
            <p className="text-sm text-gray-600 mb-4">{formatDate(stat.event_date)}</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.total_rsvps}</p>
                <p className="text-xs text-gray-600">Total RSVPs</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.total_attendees || 0}</p>
                <p className="text-xs text-gray-600">Attendees</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-yellow-600">{stat.pending_count}</span>
                <span className="text-xs text-gray-600">Pending</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-green-600">{stat.approved_count}</span>
                <span className="text-xs text-gray-600">Approved</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-red-600">{stat.rejected_count}</span>
                <span className="text-xs text-gray-600">Rejected</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-blue-600">{stat.info_requested_count}</span>
                <span className="text-xs text-gray-600">Info Req</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters and Export */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, ref#..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            />
          </div>

          {/* Status Filter - Dynamic from backend statuses */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="info_requested">Info Requested</option>
            <option value="withdrawn">Withdrawn</option>
          </select>

          {/* Event Filter - Dynamic from backend events */}
          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">All Events</option>
            {statistics.map((stat, index) => (
              <option key={`event-option-${stat.event_id}-${index}`} value={stat.event_id}>
                {stat.event_name}
              </option>
            ))}
          </select>

          {/* Export Button */}
          <button
            onClick={handleExportCSV}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            <Download className="w-5 h-5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* RSVPs Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          </div>
        ) : filteredRsvps.length === 0 ? (
          <div className="text-center py-20">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No RSVPs found</p>
          </div>
        ) : (
          <>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reference
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Event
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Members
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Submitted
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredRsvps.map((rsvp) => (
                  <tr key={rsvp.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">{rsvp.reference_number}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{rsvp.full_name}</div>
                        <div className="text-sm text-gray-500">{rsvp.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{rsvp.event_name}</div>
                      <div className="text-xs text-gray-500">{formatDate(rsvp.event_date)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-900">{rsvp.number_of_members}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(rsvp.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(rsvp.submitted_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleViewDetails(rsvp)}
                        className="text-orange-600 hover:text-orange-900 flex items-center gap-1"
                      >
                        <Eye className="w-4 h-4" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <span className="text-sm text-gray-700">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedRsvp && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Times New Roman, serif' }}>
                RSVP Details - {selectedRsvp.reference_number}
              </h2>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              {/* Status Badge */}
              <div className="mb-6">
                {getStatusBadge(selectedRsvp.status)}
              </div>

              {/* Personal Information */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3" style={{ fontFamily: 'Times New Roman, serif' }}>
                  Personal Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Full Name</p>
                    <p className="text-sm font-medium">{selectedRsvp.full_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Contact Number</p>
                    <p className="text-sm font-medium">{selectedRsvp.contact_number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="text-sm font-medium">{selectedRsvp.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Number of Members</p>
                    <p className="text-sm font-medium">{selectedRsvp.number_of_members}</p>
                  </div>
                </div>
              </div>

              {/* Event Information */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3" style={{ fontFamily: 'Times New Roman, serif' }}>
                  Event Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Event Name</p>
                    <p className="text-sm font-medium">{selectedRsvp.event_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Event Date</p>
                    <p className="text-sm font-medium">{formatDate(selectedRsvp.event_date)}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-gray-600">Location</p>
                    <p className="text-sm font-medium">{selectedRsvp.event_location}</p>
                  </div>
                </div>
              </div>

              {/* Travel Information */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3" style={{ fontFamily: 'Times New Roman, serif' }}>
                  Travel Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Arrival Date & Time</p>
                    <p className="text-sm font-medium">
                      {formatDate(selectedRsvp.arrival_date)} at {selectedRsvp.arrival_time}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Departure Date</p>
                    <p className="text-sm font-medium">{formatDate(selectedRsvp.departure_date)}</p>
                  </div>
                </div>
              </div>

              {/* Travel Documents */}
              {selectedRsvp.travel_proof_filenames && selectedRsvp.travel_proof_filenames.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3" style={{ fontFamily: 'Times New Roman, serif' }}>
                    Travel Documents
                  </h3>
                  <div className="space-y-2">
                    {selectedRsvp.travel_proof_filenames.map((filename, index) => (
                      <a
                        key={index}
                        href={`http://localhost:3001${selectedRsvp.travel_proof_urls[index]}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-orange-600 hover:text-orange-800"
                      >
                        <FileText className="w-4 h-4" />
                        {filename}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              {selectedRsvp.notes && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3" style={{ fontFamily: 'Times New Roman, serif' }}>
                    Additional Notes
                  </h3>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded">{selectedRsvp.notes}</p>
                </div>
              )}

              {/* Admin Note Input */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Note
                </label>
                <textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  placeholder="Enter note for approval/rejection/info request..."
                />
              </div>

              {/* Action Buttons */}
              {selectedRsvp.status === 'pending' || selectedRsvp.status === 'info_requested' ? (
                <div className="flex gap-3">
                  <button
                    onClick={handleApprove}
                    disabled={actionLoading}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 transition-colors"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Approve
                  </button>
                  <button
                    onClick={handleReject}
                    disabled={actionLoading}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50 transition-colors"
                  >
                    <XCircle className="w-5 h-5" />
                    Reject
                  </button>
                  <button
                    onClick={handleRequestInfo}
                    disabled={actionLoading}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-colors"
                  >
                    <Mail className="w-5 h-5" />
                    Request Info
                  </button>
                </div>
              ) : (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">
                    This RSVP has been {selectedRsvp.status === 'approved' ? 'approved' : 'rejected'} and cannot be modified.
                  </p>
                  {selectedRsvp.admin_note && (
                    <p className="text-sm text-gray-700 mt-2">
                      <strong>Admin Note:</strong> {selectedRsvp.admin_note}
                    </p>
                  )}
                </div>
              )}

              {/* Audit Log */}
              {auditLog.length > 0 && (
                <div className="mt-6 pt-6 border-t">
                  <h3 className="text-lg font-semibold mb-3" style={{ fontFamily: 'Times New Roman, serif' }}>
                    Audit Trail
                  </h3>
                  <div className="space-y-3">
                    {auditLog.map((log, index) => (
                      <div key={`audit-${log.id || index}`} className="flex gap-3 text-sm">
                        <div className="flex-shrink-0 w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">
                            {log.action.charAt(0).toUpperCase() + log.action.slice(1)} by {log.performed_by_full_name}
                          </p>
                          <p className="text-gray-600">
                            Status: {log.old_status || 'none'} → {log.new_status}
                          </p>
                          {log.comment && <p className="text-gray-600 italic">{log.comment}</p>}
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(log.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventRsvps;
