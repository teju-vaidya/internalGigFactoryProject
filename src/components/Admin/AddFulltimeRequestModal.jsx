import { useState, useRef } from 'react';
import { X, Upload, FileText, UserPlus, AlertCircle } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { api } from '../../utils/api';
import { INTERESTED_OPTIONS, SOURCE_OPTIONS, STATUS_OPTIONS } from '../../utils/fulltimeConfig';

const INITIAL_FORM = {
  fullName: '',
  phone: '',
  email: '',
  source: 'internal_data',
  sourceDetails: '',
  interestedIn: '',
  otherInterestedIn: '',
  portfolio: '',
  status: 'pending',
  adminNotes: '',
};

const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

function formatFileSize(bytes) {
  if (!bytes) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function AddFulltimeRequestModal({ isOpen, onClose }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [cvFile, setCvFile] = useState(null);
  const [fieldError, setFieldError] = useState(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef(null);
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (formData) => api.postFile('/fulltime-requests/manual', formData),
    onSuccess: (res) => {
      toast.success(res?.message || 'Candidate added successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-fulltime-requests'] });
      handleResetAndClose();
    },
    onError: (err) => {
      const field = err?.data?.field || null;
      if (field) {
        setFieldError({ field, message: err.message });
      }
      toast.error(err.message || 'Failed to add candidate');
    },
  });

  if (!isOpen) return null;

  const handleResetAndClose = () => {
    setForm(INITIAL_FORM);
    setCvFile(null);
    setFieldError(null);
    onClose();
  };

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldError?.field === key) setFieldError(null);
  };

  const handleFileSelect = (file) => {
    if (!file) return;
    const ext = `.${file.name.split('.').pop()?.toLowerCase() || ''}`;
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      toast.error('Only PDF, DOC, DOCX, JPG, and PNG files are allowed.');
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast.error('File size must be 5 MB or less.');
      return;
    }
    setCvFile(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFieldError(null);

    if (!form.fullName.trim()) {
      setFieldError({ field: 'fullName', message: 'Full name is required' });
      return;
    }
    if (!form.phone.trim() && !form.email.trim()) {
      setFieldError({ field: 'phone', message: 'Provide at least a phone number or email address' });
      return;
    }
    if (form.source === 'other' && !form.sourceDetails.trim()) {
      setFieldError({ field: 'sourceDetails', message: 'Please specify the platform or source' });
      return;
    }
    if (form.interestedIn === 'other' && !form.otherInterestedIn.trim()) {
      setFieldError({ field: 'otherInterestedIn', message: 'Please specify the area of interest' });
      return;
    }

    const payload = new FormData();
    payload.append('fullName', form.fullName.trim());
    if (form.phone.trim()) payload.append('phone', form.phone.trim());
    if (form.email.trim()) payload.append('email', form.email.trim());
    payload.append('source', form.source);
    if (form.sourceDetails.trim()) payload.append('sourceDetails', form.sourceDetails.trim());
    if (form.interestedIn) payload.append('interestedIn', form.interestedIn);
    if (form.interestedIn === 'other' && form.otherInterestedIn.trim()) {
      payload.append('otherInterestedIn', form.otherInterestedIn.trim());
    }
    if (form.portfolio.trim()) payload.append('portfolio', form.portfolio.trim());
    payload.append('status', form.status);
    if (form.adminNotes.trim()) payload.append('adminNotes', form.adminNotes.trim());
    if (cvFile) payload.append('cv', cvFile);

    createMutation.mutate(payload);
  };

  const inputClass = (field) =>
    `w-full bg-[#0c0c0e] border ${
      fieldError?.field === field ? 'border-red-500' : 'border-[#23232a]'
    } rounded-lg text-white text-xs px-3 py-2.5 outline-none focus:border-[#70d64d]`;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#121215] border border-[#23232a] w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        <div className="p-5 border-b border-[#23232a] flex items-center justify-between bg-[#0c0c0e]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#70d64d]/15 border border-[#70d64d]/30 flex items-center justify-center text-[#70d64d]">
              <UserPlus size={18} />
            </div>
            <div>
              <h3 className="text-white font-extrabold text-lg m-0">Add Candidate Entry</h3>
              <p className="text-gray-500 text-xs m-0 mt-0.5">
                Manually record candidate details from WhatsApp or other platforms
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-[#1f1f25] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
            {fieldError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-3 py-2 rounded-lg flex items-center gap-2">
                <AlertCircle size={14} className="shrink-0" />
                <span>{fieldError.message}</span>
              </div>
            )}

            {/* Source & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-gray-400 block mb-1.5 font-semibold">Platform / Source *</label>
                <select
                  value={form.source}
                  onChange={(e) => updateField('source', e.target.value)}
                  className={inputClass('source')}
                >
                  {SOURCE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-gray-400 block mb-1.5 font-semibold">Initial Status</label>
                <select
                  value={form.status}
                  onChange={(e) => updateField('status', e.target.value)}
                  className={inputClass('status')}
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-gray-400 block mb-1.5 font-semibold">
                {form.source === 'other' ? 'Specify Platform / Source *' : 'Source Note / Referrer (Optional)'}
              </label>
              <input
                type="text"
                value={form.sourceDetails}
                onChange={(e) => updateField('sourceDetails', e.target.value)}
                placeholder={
                  form.source === 'other'
                    ? 'e.g., Naukri, Walk-in, Telegram…'
                    : 'e.g., Referred by Rahul, HR WhatsApp group…'
                }
                className={inputClass('sourceDetails')}
              />
            </div>

            {/* Candidate Info */}
            <div>
              <label className="text-gray-400 block mb-1.5 font-semibold">Full Name *</label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="Enter candidate full name"
                className={inputClass('fullName')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-gray-400 block mb-1.5 font-semibold">Phone / WhatsApp Number</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="+91 9876543210"
                  className={inputClass('phone')}
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1.5 font-semibold">Email Address (Optional)</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="candidate@email.com"
                  className={inputClass('email')}
                />
              </div>
            </div>

            {/* Interest & Portfolio */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-gray-400 block mb-1.5 font-semibold">Area of Interest</label>
                <select
                  value={form.interestedIn}
                  onChange={(e) => updateField('interestedIn', e.target.value)}
                  className={inputClass('interestedIn')}
                >
                  <option value="">Select area of interest (optional)</option>
                  {INTERESTED_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt === 'other' ? 'Other' : opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-gray-400 block mb-1.5 font-semibold">Portfolio / LinkedIn URL (Optional)</label>
                <input
                  type="text"
                  value={form.portfolio}
                  onChange={(e) => updateField('portfolio', e.target.value)}
                  placeholder="https://linkedin.com/in/…"
                  className={inputClass('portfolio')}
                />
              </div>
            </div>

            {form.interestedIn === 'other' && (
              <div>
                <label className="text-gray-400 block mb-1.5 font-semibold">Specify Area of Interest *</label>
                <input
                  type="text"
                  value={form.otherInterestedIn}
                  onChange={(e) => updateField('otherInterestedIn', e.target.value)}
                  placeholder="e.g., Structural Design, MEP…"
                  className={inputClass('otherInterestedIn')}
                />
              </div>
            )}

            {/* Resume Dropzone */}
            <div>
              <label className="text-gray-400 block mb-1.5 font-semibold">
                Resume / CV (Optional · PDF, DOC, DOCX, JPG, PNG up to 5 MB)
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragEnter={(e) => { e.preventDefault(); setIsDragActive(true); }}
                onDragOver={(e) => { e.preventDefault(); setIsDragActive(true); }}
                onDragLeave={(e) => { e.preventDefault(); setIsDragActive(false); }}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragActive(false);
                  handleFileSelect(e.dataTransfer.files?.[0]);
                }}
                className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${
                  isDragActive
                    ? 'border-[#70d64d] bg-[#70d64d]/5'
                    : 'border-[#23232a] bg-[#0c0c0e] hover:border-gray-600'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ALLOWED_EXTENSIONS.join(',')}
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                  className="hidden"
                />
                {cvFile ? (
                  <div className="flex items-center justify-between gap-3 px-2">
                    <div className="flex items-center gap-2.5 min-w-0 text-left">
                      <FileText size={20} className="text-[#70d64d] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-white font-semibold truncate m-0">{cvFile.name}</p>
                        <p className="text-gray-500 text-[11px] m-0">{formatFileSize(cvFile.size)}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setCvFile(null); }}
                      className="text-red-400 hover:text-red-300 text-xs font-semibold px-2 py-1 rounded bg-red-500/10 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1 py-1 text-gray-400">
                    <Upload size={18} className="text-[#70d64d]" />
                    <span>
                      Drag &amp; drop resume here, or <span className="text-[#70d64d] font-semibold">browse</span>
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Admin Notes */}
            <div>
              <label className="text-gray-400 block mb-1.5 font-semibold">Internal Notes (Optional)</label>
              <textarea
                rows={2}
                value={form.adminNotes}
                onChange={(e) => updateField('adminNotes', e.target.value)}
                placeholder="Notes from WhatsApp chat, expected CTC, notice period, etc."
                className={`${inputClass('adminNotes')} resize-none`}
              />
            </div>
          </div>

          <div className="p-4 border-t border-[#23232a] bg-[#0c0c0e] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleResetAndClose}
              className="bg-[#1f1f25] hover:bg-[#2a2a33] text-gray-300 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="bg-[#70d64d] hover:bg-[#5dbd3d] text-black font-bold px-5 py-2 rounded-lg text-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {createMutation.isPending ? 'Saving...' : 'Save Candidate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
