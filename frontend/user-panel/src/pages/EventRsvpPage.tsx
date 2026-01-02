import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Users,
  FileText,
  Upload,
  X,
  Check,
  AlertCircle,
  Loader,
  Send,
  ChevronRight,
  CheckCircle,
  XCircle,
  Eye,
  Edit,
  Trash2
} from 'lucide-react';
import axios from 'axios';
import { SecurityUtils } from '../utils/security';

interface Event {
  id: string;
  event_name: string;
  event_code: string;
  event_date: string;
  event_location: string;
  description: string;
  registration_start_date: string;
  registration_end_date: string;
  max_attendees: number;
}

interface RsvpFormData {
  full_name: string;
  contact_number: string;
  email: string;
  event_id: string;
  number_of_members: number;
  arrival_date: string;
  arrival_time: string;
  departure_date: string;
  notes: string;
}

interface UserRsvp {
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
  notes: string;
}

const EventRsvpPage: React.FC = () => {
  const [currentView, setCurrentView] = useState<'form' | 'my-rsvps'>('form');
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState('');
  const [error, setError] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [myRsvps, setMyRsvps] = useState<UserRsvp[]>([]);
  const [myRsvpsLoading, setMyRsvpsLoading] = useState(false);
  const [selectedRsvpDetail, setSelectedRsvpDetail] = useState<UserRsvp | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const [formData, setFormData] = useState<RsvpFormData>({
    full_name: '',
    contact_number: '',
    email: '',
    event_id: '',
    number_of_members: 1,
    arrival_date: '',
    arrival_time: '',
    departure_date: '',
    notes: ''
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (currentView === 'my-rsvps') {
      fetchMyRsvps();
    }
  }, [currentView]);

  const fetchEvents = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/events');
      setEvents(response.data.data || []);
    } catch (err) {
      console.error('Error fetching events:', err);
      setError('Failed to load events. Please try again.');
    }
  };

  const fetchMyRsvps = async () => {
    try {
      setMyRsvpsLoading(true);
      const token = SecurityUtils.getSecureToken();
      if (!token) {
        setError('Please login to view your RSVPs');
        return;
      }

      const response = await axios.get('http://localhost:3001/api/rsvp/my-rsvps', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      setMyRsvps(response.data.data || []);
    } catch (err: any) {
      console.error('Error fetching my RSVPs:', err);
      setError(err.response?.data?.message || 'Failed to load your RSVPs');
    } finally {
      setMyRsvpsLoading(false);
    }
  };

  const handleWithdrawRsvp = async (rsvpId: string) => {
    if (!confirm('Are you sure you want to withdraw this RSVP?')) {
      return;
    }

    try {
      const token = SecurityUtils.getSecureToken();
      await axios.delete(`http://localhost:3001/api/rsvp/${rsvpId}/withdraw`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      alert('RSVP withdrawn successfully');
      fetchMyRsvps();
    } catch (err: any) {
      console.error('Error withdrawing RSVP:', err);
      alert(err.response?.data?.message || 'Failed to withdraw RSVP');
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      approved: 'bg-green-100 text-green-800 border-green-300',
      rejected: 'bg-red-100 text-red-800 border-red-300',
      info_requested: 'bg-blue-100 text-blue-800 border-blue-300',
      withdrawn: 'bg-gray-100 text-gray-800 border-gray-300'
    };

    const icons = {
      pending: <Clock className="w-4 h-4" />,
      approved: <CheckCircle className="w-4 h-4" />,
      rejected: <XCircle className="w-4 h-4" />,
      info_requested: <AlertCircle className="w-4 h-4" />,
      withdrawn: <XCircle className="w-4 h-4" />
    };

    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border-2 ${styles[status as keyof typeof styles]}`}>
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);

      // Validate file size (10MB max)
      const invalidFiles = newFiles.filter(file => file.size > 10 * 1024 * 1024);
      if (invalidFiles.length > 0) {
        setError('Some files exceed 10MB limit');
        return;
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
      const invalidTypes = newFiles.filter(file => !allowedTypes.includes(file.type));
      if (invalidTypes.length > 0) {
        setError('Only JPEG, PNG, WEBP, and PDF files are allowed');
        return;
      }

      // Limit to 5 files
      const totalFiles = uploadedFiles.length + newFiles.length;
      if (totalFiles > 5) {
        setError('Maximum 5 files allowed');
        return;
      }

      setUploadedFiles(prev => [...prev, ...newFiles]);
      setError('');
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validation
      if (!formData.full_name || !formData.contact_number || !formData.email || !formData.event_id) {
        setError('Please fill in all required fields');
        setLoading(false);
        return;
      }

      if (uploadedFiles.length === 0) {
        setError('Please upload at least one travel proof document');
        setLoading(false);
        return;
      }

      // Create FormData
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        data.append(key, formData[key as keyof RsvpFormData].toString());
      });

      // Append files
      uploadedFiles.forEach(file => {
        data.append('travel_proofs', file);
      });

      // Get token using SecurityUtils
      const token = SecurityUtils.getSecureToken();
      if (!token) {
        setError('Please login to submit RSVP');
        setLoading(false);
        return;
      }

      // Submit
      const response = await axios.post('http://localhost:3001/api/rsvp', data, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      setReferenceNumber(response.data.data.reference_number);
      setSubmitSuccess(true);

      // Reset form
      setFormData({
        full_name: '',
        contact_number: '',
        email: '',
        event_id: '',
        number_of_members: 1,
        arrival_date: '',
        arrival_time: '',
        departure_date: '',
        notes: ''
      });
      setUploadedFiles([]);

    } catch (err: any) {
      console.error('Error submitting RSVP:', err);
      setError(err.response?.data?.message || 'Failed to submit RSVP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-12 h-12 text-green-600" />
          </div>

          <h2 className="text-3xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Times New Roman, serif' }}>
            RSVP Submitted Successfully!
          </h2>

          <p className="text-gray-600 mb-6">
            Your arrival request has been submitted and is awaiting admin approval.
          </p>

          <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-orange-800 mb-2">Reference Number</p>
            <p className="text-2xl font-bold text-orange-600" style={{ fontFamily: 'Times New Roman, serif' }}>
              {referenceNumber}
            </p>
            <p className="text-xs text-orange-600 mt-2">
              Please save this number for future reference
            </p>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => {
                setSubmitSuccess(false);
                setReferenceNumber('');
                setCurrentView('my-rsvps');
              }}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              View My RSVPs
              <ChevronRight className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                setSubmitSuccess(false);
                setReferenceNumber('');
                setCurrentView('form');
              }}
              className="w-full bg-white border-2 border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Submit Another RSVP
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Times New Roman, serif' }}>
            Event Arrival & RSVP
          </h1>
          <p className="text-gray-600">
            Register your attendance for our annual functions
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow-md p-2 mb-6 flex gap-2">
          <button
            onClick={() => setCurrentView('form')}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-colors ${
              currentView === 'form'
                ? 'bg-orange-500 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Submit New RSVP
          </button>
          <button
            onClick={() => setCurrentView('my-rsvps')}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-colors ${
              currentView === 'my-rsvps'
                ? 'bg-orange-500 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            My RSVPs
          </button>
        </div>

        {currentView === 'form' ? (
          /* RSVP Form */
          <div className="bg-white rounded-2xl shadow-xl p-8">
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-red-800 font-semibold">Error</p>
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Event Selection */}
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Select Event <span className="text-red-500">*</span>
                </label>
                <select
                  name="event_id"
                  value={formData.event_id}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none transition-colors"
                >
                  <option value="">Choose an event...</option>
                  {events.map(event => (
                    <option key={event.id} value={event.id}>
                      {event.event_name} - {new Date(event.event_date).toLocaleDateString()}
                    </option>
                  ))}
                </select>
              </div>

              {/* Personal Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none transition-colors"
                    placeholder="Enter your full name"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Contact Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="contact_number"
                    value={formData.contact_number}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none transition-colors"
                    placeholder="+91 9876543210"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none transition-colors"
                  placeholder="your.email@example.com"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Number of Members Arriving <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="number_of_members"
                  value={formData.number_of_members}
                  onChange={handleInputChange}
                  min="1"
                  required
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Travel Details */}
              <div className="border-t-2 border-gray-200 pt-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Times New Roman, serif' }}>
                  Travel Details
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">
                      Arrival Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="arrival_date"
                      value={formData.arrival_date}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">
                      Arrival Time <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="time"
                      name="arrival_time"
                      value={formData.arrival_time}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <label className="block text-gray-700 font-semibold mb-2">
                    Departure Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="departure_date"
                    value={formData.departure_date}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Notes / Remarks
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none transition-colors resize-none"
                  placeholder="Any special requirements or information..."
                />
              </div>

              {/* File Upload */}
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Upload Travel Proof <span className="text-red-500">*</span>
                  <span className="text-sm text-gray-500 ml-2">(Train/Flight ticket)</span>
                </label>

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-orange-500 transition-colors cursor-pointer">
                  <input
                    type="file"
                    id="file-upload"
                    multiple
                    accept="image/*,.pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-700 font-semibold mb-1">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-sm text-gray-500">
                      JPEG, PNG, PDF (max 10MB each, up to 5 files)
                    </p>
                  </label>
                </div>

                {/* Uploaded Files */}
                {uploadedFiles.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {uploadedFiles.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border border-gray-200"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-orange-500" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{file.name}</p>
                            <p className="text-xs text-gray-500">
                              {(file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(index)}
                          className="text-red-500 hover:text-red-700 p-1"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 px-6 rounded-lg transition-colors flex items-center justify-center gap-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader className="w-6 h-6 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-6 h-6" />
                      Submit RSVP
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* My RSVPs View */
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'Times New Roman, serif' }}>
              My RSVPs
            </h2>

            {myRsvpsLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader className="w-12 h-12 text-orange-500 animate-spin" />
              </div>
            ) : myRsvps.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">No RSVPs found</p>
                <p className="text-sm text-gray-500">You haven't submitted any RSVPs yet.</p>
                <button
                  onClick={() => setCurrentView('form')}
                  className="mt-6 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
                >
                  Submit Your First RSVP
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {myRsvps.map((rsvp) => (
                  <div
                    key={rsvp.id}
                    className="border-2 border-gray-200 rounded-lg p-6 hover:border-orange-300 transition-colors"
                  >
                    {/* Header */}
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'Times New Roman, serif' }}>
                          {rsvp.event_name}
                        </h3>
                        <p className="text-sm text-gray-500">
                          Ref: {rsvp.reference_number}
                        </p>
                      </div>
                      {getStatusBadge(rsvp.status)}
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">{rsvp.number_of_members} member{rsvp.number_of_members > 1 ? 's' : ''}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Event: {formatDate(rsvp.event_date)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Arrival: {formatDate(rsvp.arrival_date)} at {rsvp.arrival_time}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Departure: {formatDate(rsvp.departure_date)}</span>
                      </div>
                    </div>

                    {/* Admin Note */}
                    {rsvp.admin_note && (
                      <div className="bg-blue-50 border-l-4 border-blue-500 p-3 mb-4">
                        <p className="text-xs font-semibold text-blue-800 mb-1">Admin Note:</p>
                        <p className="text-sm text-blue-900">{rsvp.admin_note}</p>
                      </div>
                    )}

                    {/* Submitted Date */}
                    <p className="text-xs text-gray-500 mb-4">
                      Submitted: {new Date(rsvp.submitted_at).toLocaleString()}
                    </p>

                    {/* Action Buttons */}
                    <div className="flex gap-2 flex-wrap">
                      <button
                        onClick={() => {
                          setSelectedRsvpDetail(rsvp);
                          setShowDetailModal(true);
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-semibold"
                      >
                        <Eye className="w-4 h-4" />
                        View Details
                      </button>

                      {rsvp.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleWithdrawRsvp(rsvp.id)}
                            className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-semibold"
                          >
                            <Trash2 className="w-4 h-4" />
                            Withdraw
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Detail Modal */}
        {showDetailModal && selectedRsvpDetail && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Times New Roman, serif' }}>
                  RSVP Details
                </h2>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-3xl leading-none"
                >
                  ×
                </button>
              </div>

              <div className="p-6">
                {/* Reference and Status */}
                <div className="mb-6">
                  <p className="text-sm text-gray-600 mb-2">Reference Number</p>
                  <p className="text-xl font-bold text-orange-600 mb-4" style={{ fontFamily: 'Times New Roman, serif' }}>
                    {selectedRsvpDetail.reference_number}
                  </p>
                  {getStatusBadge(selectedRsvpDetail.status)}
                </div>

                {/* Event Information */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3 text-gray-900" style={{ fontFamily: 'Times New Roman, serif' }}>
                    Event Information
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <p className="text-sm"><span className="font-semibold">Event:</span> {selectedRsvpDetail.event_name}</p>
                    <p className="text-sm"><span className="font-semibold">Date:</span> {formatDate(selectedRsvpDetail.event_date)}</p>
                    <p className="text-sm"><span className="font-semibold">Location:</span> {selectedRsvpDetail.event_location}</p>
                  </div>
                </div>

                {/* Personal Information */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3 text-gray-900" style={{ fontFamily: 'Times New Roman, serif' }}>
                    Your Information
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <p className="text-sm"><span className="font-semibold">Name:</span> {selectedRsvpDetail.full_name}</p>
                    <p className="text-sm"><span className="font-semibold">Contact:</span> {selectedRsvpDetail.contact_number}</p>
                    <p className="text-sm"><span className="font-semibold">Email:</span> {selectedRsvpDetail.email}</p>
                    <p className="text-sm"><span className="font-semibold">Number of Members:</span> {selectedRsvpDetail.number_of_members}</p>
                  </div>
                </div>

                {/* Travel Details */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3 text-gray-900" style={{ fontFamily: 'Times New Roman, serif' }}>
                    Travel Details
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <p className="text-sm"><span className="font-semibold">Arrival:</span> {formatDate(selectedRsvpDetail.arrival_date)} at {selectedRsvpDetail.arrival_time}</p>
                    <p className="text-sm"><span className="font-semibold">Departure:</span> {formatDate(selectedRsvpDetail.departure_date)}</p>
                  </div>
                </div>

                {/* Travel Documents */}
                {selectedRsvpDetail.travel_proof_filenames && selectedRsvpDetail.travel_proof_filenames.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-3 text-gray-900" style={{ fontFamily: 'Times New Roman, serif' }}>
                      Travel Documents
                    </h3>
                    <div className="space-y-2">
                      {selectedRsvpDetail.travel_proof_filenames.map((filename, index) => (
                        <a
                          key={index}
                          href={`http://localhost:3001${selectedRsvpDetail.travel_proof_urls[index]}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-orange-600 hover:text-orange-800 text-sm"
                        >
                          <FileText className="w-4 h-4" />
                          {filename}
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notes */}
                {selectedRsvpDetail.notes && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-3 text-gray-900" style={{ fontFamily: 'Times New Roman, serif' }}>
                      Your Notes
                    </h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-700">{selectedRsvpDetail.notes}</p>
                    </div>
                  </div>
                )}

                {/* Admin Note */}
                {selectedRsvpDetail.admin_note && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-3 text-gray-900" style={{ fontFamily: 'Times New Roman, serif' }}>
                      Admin Note
                    </h3>
                    <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
                      <p className="text-sm text-blue-900">{selectedRsvpDetail.admin_note}</p>
                    </div>
                  </div>
                )}

                {/* Close Button */}
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventRsvpPage;
