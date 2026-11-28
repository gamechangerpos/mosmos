/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * MOS MOS SAFARIS — Two-Way Automated Email Dispatch & Confirmation Audit Log
 * Mirrored from Sinit Architecture with search, status filters, clean all data,
 * and preview modal rendering the exact HTML email body.
 */

import React, { useState } from 'react';
import { 
  Mail, 
  Search, 
  CheckCircle2, 
  Clock, 
  Send, 
  Filter, 
  ExternalLink, 
  Eye, 
  X, 
  FileText, 
  ShieldCheck, 
  Trash2 
} from 'lucide-react';
import { EmailLog, SiteSettings } from '../../types';
import { clearAllEmailLogs, deleteEmailLog } from '../../services/adminService';

interface EmailLogsTabProps {
  logs: EmailLog[];
  settings: SiteSettings;
  showToast: (type: 'success' | 'error' | 'info' | 'warning', title: string, message?: string) => void;
}

export const EmailLogsTab: React.FC<EmailLogsTabProps> = ({ logs = [], settings, showToast }) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedLog, setSelectedLog] = useState<EmailLog | null>(null);
  const [isClearingAll, setIsClearingAll] = useState<boolean>(false);

  const safeLogs = Array.isArray(logs) ? logs : [];

  const handleClearAllLogs = async () => {
    if (safeLogs.length === 0) {
      showToast('warning', 'No Records', 'There are no email logs to clean.');
      return;
    }
    if (!window.confirm(`Are you sure you want to clean all ${safeLogs.length} email logs? This cannot be undone.`)) {
      return;
    }
    setIsClearingAll(true);
    try {
      await clearAllEmailLogs();
      setSelectedLog(null);
      showToast('success', 'Data Cleaned', 'All email logs have been cleaned successfully.');
    } catch (err: any) {
      showToast('error', 'Clean Failed', err.message || 'Could not clean email logs.');
    } finally {
      setIsClearingAll(false);
    }
  };

  const handleDeleteSingleLog = async (logId: string) => {
    try {
      await deleteEmailLog(logId);
      if (selectedLog?.id === logId) setSelectedLog(null);
      showToast('info', 'Record Deleted', 'Email log removed.');
    } catch (err: any) {
      showToast('error', 'Delete Failed', err.message || 'Could not delete log.');
    }
  };

  const search = searchTerm.trim().toLowerCase();
  const filteredLogs = safeLogs.filter((log) => {
    if (!log) return false;
    if (!search) return true;
    const to = String(log.toEmail || '').toLowerCase();
    const name = String(log.recipientName || '').toLowerCase();
    const sub = String(log.subject || '').toLowerCase();
    const typ = String(log.type || '').toLowerCase();
    return to.includes(search) || name.includes(search) || sub.includes(search) || typ.includes(search);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-[#E2E8F0] shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#1D4ED8]/10 text-[#1D4ED8] text-[11px] font-bold mb-1">
              <Mail className="w-3.5 h-3.5" />
              <span>Two-Way Automated Dispatch System</span>
            </div>
            <h2 className="text-xl font-bold text-[#0F2744]">
              Email Notifications & Confirmation Audit Log
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Comprehensive log of every automated confirmation email dispatched to clients upon inquiry submissions, itinerary requests, or booking updates.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleClearAllLogs}
              disabled={isClearingAll || logs.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              title="Clean All Email Logs"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-600" />
              <span>{isClearingAll ? 'Cleaning...' : 'Clean All Data'}</span>
            </button>
            <div className="bg-[#ECFDF5] px-3.5 py-2 rounded-xl border border-[#A7F3D0] flex items-center gap-2 text-xs font-bold text-[#065F46]">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
              <span>Auto-Mailer: Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm flex items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search logs by recipient, email address, subject, or type..."
            className="w-full pl-9 pr-3.5 py-1.5 text-xs rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0F2744]"
          />
        </div>
        <div className="text-xs text-[#64748B] font-medium hidden sm:block">
          Showing {filteredLogs.length} of {logs.length} logged messages
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#64748B]">
            No email dispatch logs recorded yet. Automated emails trigger whenever a client submits an inquiry or booking.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] uppercase font-bold text-[#64748B] tracking-wider">
                  <th className="py-3 px-4">Recipient</th>
                  <th className="py-3 px-4">Subject & Type</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Delivery Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filteredLogs.map((log) => (
                  <tr key={log.id || `log-${Math.random()}`} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#0F2744]">{log.recipientName || 'Operations Administrator'}</div>
                      <div className="text-[#64748B] text-[11px]">{log.toEmail || 'No recipient email'}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#0F2744] max-w-sm truncate">{log.subject || 'Safari Notification'}</div>
                      <span className="inline-block mt-0.5 px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-[#EFF6FF] text-[#1E40AF]">
                        {String(log.type || 'notification').replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#64748B] text-[11px] whitespace-nowrap">
                      {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'Recent'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        log.status === 'delivered' || log.status === 'sent'
                          ? 'bg-[#DCFCE7] text-[#166534]'
                          : 'bg-[#FEF3C7] text-[#92400E]'
                      }`}>
                        <CheckCircle2 className="w-3 h-3 text-[#16A34A]" />
                        <span className="capitalize">{log.status || 'Delivered'}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedLog(log)}
                          className="px-2.5 py-1 rounded-lg border border-[#CBD5E1] hover:bg-[#F1F5F9] text-[#0F2744] text-[11px] font-semibold flex items-center gap-1 transition-colors"
                        >
                          <Eye className="w-3 h-3 text-[#D97706]" />
                          <span>Preview</span>
                        </button>
                        <button
                          onClick={() => handleDeleteSingleLog(log.id)}
                          className="p-1 rounded-lg text-[#94A3B8] hover:text-red-600 transition-colors"
                          title="Delete log"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ----------------- EMAIL HTML PREVIEW MODAL ----------------- */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full border border-[#CBD5E1] shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col">
            <div className="p-5 bg-[#0F2744] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#D97706]" />
                <h3 className="text-sm font-bold text-white">Email Message Dispatch Record</h3>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs overflow-y-auto flex-1">
              <div className="bg-[#F8FAFC] p-3.5 rounded-xl border border-[#E2E8F0] space-y-1">
                <div><strong>To:</strong> {selectedLog.recipientName} &lt;{selectedLog.toEmail}&gt;</div>
                <div><strong>Subject:</strong> {selectedLog.subject}</div>
                <div><strong>Date Sent:</strong> {new Date(selectedLog.timestamp).toLocaleString()}</div>
                <div><strong>Dispatch Log ID:</strong> <span className="font-mono text-[#64748B]">{selectedLog.id}</span></div>
              </div>

              <div className="border border-[#CBD5E1] rounded-2xl p-4 bg-white overflow-x-auto shadow-inner">
                <div className="text-[10px] font-bold text-[#64748B] mb-2 uppercase tracking-wider">
                  Dispatched HTML Render
                </div>
                {selectedLog.bodyHtml ? (
                  <div 
                    className="prose prose-sm max-w-none text-xs"
                    dangerouslySetInnerHTML={{ __html: selectedLog.bodyHtml }}
                  />
                ) : (
                  <div className="p-4 bg-[#F8FAFC] rounded-lg text-[#334155] whitespace-pre-line">
                    {selectedLog.contentSummary || 'No HTML body recorded for this legacy dispatch.'}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-5 py-2 bg-[#0F2744] text-white text-xs font-semibold rounded-xl hover:bg-[#1E3A5F]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
