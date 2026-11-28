/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * MOS MOS SAFARIS — Unified Customer Directory & Expedition Client Dossiers
 * Mirrored from Sinit Architecture with 4 KPI cards, multi-channel filters,
 * real-time case notes autosaving, email resend modals, and direct WhatsApp chat.
 */

import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  Calendar, 
  Clock, 
  Mail, 
  Phone, 
  MessageSquare, 
  Plus, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  Trash2, 
  Edit, 
  ExternalLink, 
  Send, 
  FileText, 
  RefreshCw, 
  UserCheck, 
  Eye, 
  X, 
  Printer, 
  ShieldCheck, 
  Building, 
  MapPin, 
  ChevronRight,
  Compass
} from 'lucide-react';
import { CustomerRecord, CustomerStatus, CustomerType, SiteSettings } from '../../types';
import { 
  saveCustomer, 
  updateCustomerStatus, 
  deleteCustomer, 
  clearAllCustomers,
  addManualCustomer, 
  resendCustomerConfirmationEmail 
} from '../../services/adminService';

interface CustomersTabProps {
  customers: CustomerRecord[];
  settings?: SiteSettings;
  showToast: (type: 'success' | 'error' | 'info' | 'warning', title: string, message?: string) => void;
}

export const CustomersTab: React.FC<CustomersTabProps> = ({ customers = [], settings = {} as SiteSettings, showToast }) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  
  // Ensure safe array
  const safeCustomers = Array.isArray(customers) ? customers : [];

  // Selected Customer for Details Modal
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord | null>(null);
  
  // New Customer Modal
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newCustomerForm, setNewCustomerForm] = useState<{
    fullName: string;
    email: string;
    phone: string;
    type: CustomerType;
    serviceRequested: string;
    preferredDate: string;
    preferredTime: string;
    meetingMethod: string;
    status: CustomerStatus;
    notes: string;
    sendEmailNotification: boolean;
  }>({
    fullName: '',
    email: '',
    phone: '',
    type: 'appointment',
    serviceRequested: 'Custom Safari Consultation',
    preferredDate: new Date().toISOString().split('T')[0],
    preferredTime: 'Morning (9:00 AM - 12:00 PM)',
    meetingMethod: 'WhatsApp Call (+256 782 844 193)',
    status: 'Lead',
    notes: '',
    sendEmailNotification: true,
  });

  // Email Preview Modal
  const [emailPreviewCustomer, setEmailPreviewCustomer] = useState<CustomerRecord | null>(null);
  const [customEmailNote, setCustomEmailNote] = useState<string>('');
  const [isSendingEmail, setIsSendingEmail] = useState<boolean>(false);

  // Filtered list with 100% null/undefined safety
  const filteredCustomers = safeCustomers.filter((cust) => {
    if (!cust) return false;
    const name = String(cust.fullName || '').toLowerCase();
    const email = String(cust.email || '').toLowerCase();
    const phone = String(cust.phone || '').toLowerCase();
    const service = String(cust.serviceRequested || cust.programOfInterest || '').toLowerCase();
    const notes = String(cust.notes || '').toLowerCase();
    const subject = String(cust.inquirySubject || '').toLowerCase();
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch = !search || 
      name.includes(search) ||
      email.includes(search) ||
      phone.includes(search) ||
      service.includes(search) ||
      notes.includes(search) ||
      subject.includes(search);

    const custStatus = String(cust.status || 'Lead').toLowerCase();
    const matchesStatus = statusFilter === 'all' || custStatus === statusFilter.toLowerCase();
    const matchesType = typeFilter === 'all' || cust.type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  // KPI Metrics
  const totalCount = safeCustomers.length;
  const activeCount = safeCustomers.filter(c => c && ['Active', 'In Progress', 'Retained'].includes(c.status || '')).length;
  const appointmentCount = safeCustomers.filter(c => c && c.type === 'appointment').length;
  const emailDispatchedCount = safeCustomers.filter(c => c && c.emailSent === true).length;

  const handleClearAllData = async () => {
    if (customers.length === 0) {
      showToast('warning', 'No Records', 'There are no customer records to clean.');
      return;
    }
    if (!window.confirm(`Are you sure you want to clean all ${customers.length} customer records? This action cannot be undone.`)) {
      return;
    }
    try {
      await clearAllCustomers();
      setSelectedCustomer(null);
      showToast('success', 'Data Cleaned', 'All customer dossiers have been cleaned successfully.');
    } catch (err: any) {
      showToast('error', 'Clean Failed', err.message || 'Could not clean customers.');
    }
  };

  const handleExportCSV = () => {
    if (filteredCustomers.length === 0) {
      showToast('warning', 'Export Empty', 'No customer records to export.');
      return;
    }
    const headers = ['Full Name', 'Email', 'Phone', 'Channel', 'Service/Itinerary', 'Status', 'Registered Date', 'Email Sent', 'Notes'];
    const rows = filteredCustomers.map(c => [
      `"${c.fullName.replace(/"/g, '""')}"`,
      `"${c.email}"`,
      `"${c.phone}"`,
      `"${c.type}"`,
      `"${(c.serviceRequested || c.programOfInterest || '').replace(/"/g, '""')}"`,
      `"${c.status}"`,
      `"${new Date(c.createdAt).toLocaleDateString()}"`,
      `"${c.emailSent ? 'Yes' : 'No'}"`,
      `"${(c.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `mosmos_clients_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('success', 'CSV Exported', `Downloaded ${filteredCustomers.length} records.`);
  };

  const handleAddCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerForm.fullName.trim() || !newCustomerForm.email.trim()) {
      showToast('error', 'Validation Error', 'Full Name and Email are required.');
      return;
    }

    try {
      const createdId = await addManualCustomer({
        fullName: newCustomerForm.fullName.trim(),
        email: newCustomerForm.email.trim(),
        phone: newCustomerForm.phone.trim(),
        type: newCustomerForm.type,
        serviceRequested: newCustomerForm.serviceRequested,
        programOfInterest: newCustomerForm.serviceRequested,
        preferredDate: newCustomerForm.preferredDate,
        preferredTime: newCustomerForm.preferredTime,
        meetingMethod: newCustomerForm.meetingMethod,
        status: newCustomerForm.status,
        notes: newCustomerForm.notes,
        source: 'Admin Manual Entry',
        emailSent: newCustomerForm.sendEmailNotification,
      });

      if (newCustomerForm.sendEmailNotification) {
        await resendCustomerConfirmationEmail({
          id: createdId,
          fullName: newCustomerForm.fullName.trim(),
          email: newCustomerForm.email.trim(),
          phone: newCustomerForm.phone.trim(),
          type: newCustomerForm.type,
          serviceRequested: newCustomerForm.serviceRequested,
          status: newCustomerForm.status,
          source: 'Admin Manual Entry',
          createdAt: new Date().toISOString()
        });
      }

      setShowAddModal(false);
      setNewCustomerForm({
        fullName: '',
        email: '',
        phone: '',
        type: 'appointment',
        serviceRequested: 'Custom Safari Consultation',
        preferredDate: new Date().toISOString().split('T')[0],
        preferredTime: 'Morning (9:00 AM - 12:00 PM)',
        meetingMethod: 'WhatsApp Call (+256 782 844 193)',
        status: 'Lead',
        notes: '',
        sendEmailNotification: true,
      });
      showToast('success', 'Client Registered', `Client "${newCustomerForm.fullName}" saved to directory.`);
    } catch (err: any) {
      showToast('error', 'Registration Failed', err.message || 'Could not save customer.');
    }
  };

  const handleResendEmail = async () => {
    if (!emailPreviewCustomer) return;
    setIsSendingEmail(true);
    try {
      await resendCustomerConfirmationEmail(emailPreviewCustomer, customEmailNote);
      showToast('success', 'Email Dispatched', `Confirmation sent to ${emailPreviewCustomer.email}.`);
      setEmailPreviewCustomer(null);
      setCustomEmailNote('');
    } catch (err: any) {
      showToast('error', 'Dispatch Error', err.message || 'Failed to dispatch email.');
    } finally {
      setIsSendingEmail(false);
    }
  };

  const handleDeleteCustomer = async (id: string, name: string) => {
    if (!window.confirm(`Delete client record for "${name}"? This cannot be undone.`)) return;
    try {
      await deleteCustomer(id);
      if (selectedCustomer?.id === id) setSelectedCustomer(null);
      showToast('info', 'Record Deleted', `Client "${name}" removed from database.`);
    } catch (err: any) {
      showToast('error', 'Error', err.message || 'Could not delete customer.');
    }
  };

  return (
    <div className="space-y-6">
      {/* 4 Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">Total Clients</span>
            <div className="w-8 h-8 rounded-lg bg-[#D97706]/10 text-[#D97706] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-[#0F2744] mt-2">{totalCount}</div>
          <div className="text-[11px] text-[#64748B] mt-1">Unified client directory</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">Appointments</span>
            <div className="w-8 h-8 rounded-lg bg-[#0F2744]/10 text-[#0F2744] flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-[#0F2744] mt-2">{appointmentCount}</div>
          <div className="text-[11px] text-[#64748B] mt-1">Booked consultations</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">Active Inquiries</span>
            <div className="w-8 h-8 rounded-lg bg-[#16A34A]/10 text-[#16A34A] flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-[#0F2744] mt-2">{activeCount}</div>
          <div className="text-[11px] text-[#16A34A] font-semibold mt-1">Active files</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">Emails Dispatched</span>
            <div className="w-8 h-8 rounded-lg bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-[#0F2744] mt-2">{emailDispatchedCount}</div>
          <div className="text-[11px] text-[#2563EB] font-semibold mt-1">Automatic receipts sent</div>
        </div>
      </div>

      {/* Control Bar: Search, Filters & Actions */}
      <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex flex-1 flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search clients by name, email, phone, notes..."
              className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0F2744]"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs py-2 px-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] font-medium text-[#0F2744]"
            >
              <option value="all">All Statuses</option>
              <option value="Lead">Lead</option>
              <option value="Active">Active</option>
              <option value="Pending Review">Pending Review</option>
              <option value="In Progress">In Progress</option>
              <option value="Retained">Retained</option>
              <option value="Completed">Completed</option>
              <option value="Archived">Archived</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-xs py-2 px-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] font-medium text-[#0F2744]"
            >
              <option value="all">All Channels</option>
              <option value="appointment">Appointment</option>
              <option value="inquiry">Contact Form</option>
              <option value="registered">Registered</option>
              <option value="consultation">Consultation</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleClearAllData}
            disabled={customers.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            title="Clean All Customers"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-600" />
            <span className="hidden sm:inline">Clean All</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#0F2744] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#64748B]" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-[#0F2744] hover:bg-[#1E3A5F] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#D97706]" />
            <span>Add Client</span>
          </button>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
        {filteredCustomers.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#64748B]">
            No client records matching your criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] uppercase font-bold text-[#64748B] tracking-wider">
                  <th className="py-3 px-4">Client Name</th>
                  <th className="py-3 px-4">Contact Details</th>
                  <th className="py-3 px-4">Channel / Itinerary</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Registered</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filteredCustomers.map((cust) => {
                  const digits = String(cust?.phone || '').replace(/\D/g, '');
                  const displayName = cust?.fullName || 'Anonymous Guest';
                  const initial = (displayName.trim().charAt(0) || 'G').toUpperCase();
                  const registeredDate = cust?.createdAt ? new Date(cust.createdAt).toLocaleDateString() : 'Recent';

                  return (
                    <tr key={cust.id || `cust-${Math.random()}`} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3.5 px-4 font-bold text-[#0F2744]">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-[#0F2744] text-[#D97706] text-xs font-bold flex items-center justify-center shrink-0">
                            {initial}
                          </div>
                          <span>{displayName}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#64748B]">
                        <div><a href={`mailto:${cust?.email || ''}`} className="text-[#0F2744] hover:underline font-medium">{cust?.email || 'No email provided'}</a></div>
                        <div className="text-[11px] text-[#64748B]">{cust?.phone || 'No phone'}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-[#0F2744]">
                          {cust.serviceRequested || cust.programOfInterest || cust.inquirySubject || 'Safari Inquiry'}
                        </span>
                        <div className="text-[10px] text-[#64748B] uppercase">{cust.type || 'inquiry'}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={cust.status || 'Lead'}
                          onChange={async (e) => {
                            const newStatus = e.target.value as CustomerStatus;
                            try {
                              await updateCustomerStatus(cust.id, newStatus);
                              showToast('success', 'Status Updated', `Status changed to ${newStatus}.`);
                            } catch {
                              showToast('error', 'Error', 'Failed to update status.');
                            }
                          }}
                          className="text-[11px] font-bold px-2.5 py-1 rounded-lg border border-[#CBD5E1] bg-white cursor-pointer"
                        >
                          <option value="Lead">Lead</option>
                          <option value="Active">Active</option>
                          <option value="Pending Review">Pending Review</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Retained">Retained</option>
                          <option value="Completed">Completed</option>
                          <option value="Archived">Archived</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-[#64748B] text-[11px]">
                        {registeredDate}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Dossier button */}
                          <button
                            onClick={() => setSelectedCustomer(cust)}
                            className="p-1.5 rounded-lg border border-[#CBD5E1] text-[#0F2744] hover:bg-[#F1F5F9] transition-colors"
                            title="View Client Dossier & Case Notes"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Email preview / resend */}
                          <button
                            onClick={() => setEmailPreviewCustomer(cust)}
                            className="p-1.5 rounded-lg border border-[#CBD5E1] text-[#2563EB] hover:bg-[#EFF6FF] transition-colors"
                            title="Preview / Re-send Official Confirmation Email"
                          >
                            <Mail className="w-3.5 h-3.5" />
                          </button>

                          {/* WhatsApp Chat link */}
                          {digits && (
                            <a
                              href={`https://wa.me/${digits}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] text-[#16A34A] hover:bg-[#DCFCE7] transition-colors"
                              title="Chat on WhatsApp"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                            </a>
                          )}

                          {/* Delete button */}
                          <button
                            onClick={() => handleDeleteCustomer(cust.id, displayName)}
                            className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                            title="Delete Client"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ----------------- MODAL 1: CUSTOMER DOSSIER & REAL-TIME CASE NOTES ----------------- */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full border border-[#CBD5E1] shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col">
            <div className="p-6 bg-[#0F2744] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1E3A5F] text-[#D97706] font-bold text-base flex items-center justify-center">
                  {((selectedCustomer.fullName || 'Guest').trim().charAt(0) || 'G').toUpperCase()}
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">{selectedCustomer.fullName || 'Anonymous Client'}</h3>
                  <p className="text-xs text-[#94A3B8]">{selectedCustomer.email || 'No email'} • {selectedCustomer.phone || 'No phone'}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
              <div className="grid grid-cols-2 gap-4 bg-[#F8FAFC] p-4 rounded-2xl border border-[#E2E8F0]">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#64748B]">Service / Itinerary</span>
                  <p className="font-semibold text-[#0F2744] mt-0.5">{selectedCustomer.serviceRequested || 'Custom Safari'}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#64748B]">Intake Channel</span>
                  <p className="font-semibold text-[#0F2744] mt-0.5 capitalize">{selectedCustomer.type}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#64748B]">Preferred Travel Window</span>
                  <p className="font-semibold text-[#0F2744] mt-0.5">{selectedCustomer.preferredDate || 'Flexible 2026/2027'}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#64748B]">Consultation Method</span>
                  <p className="font-semibold text-[#0F2744] mt-0.5">{selectedCustomer.meetingMethod || 'WhatsApp / Direct Line'}</p>
                </div>
              </div>

              {selectedCustomer.inquiryMessage && (
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#64748B] block mb-1">Original Guest Message</span>
                  <div className="p-3.5 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] text-[#334155] leading-relaxed">
                    {selectedCustomer.inquiryMessage}
                  </div>
                </div>
              )}

              {/* Real-time Case Notes (autosaves on blur) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F2744]">Expedition Architect & Confidential Case Notes</span>
                  <span className="text-[10px] text-[#64748B]">Autosaves to Firestore on blur</span>
                </div>
                <textarea
                  rows={4}
                  defaultValue={selectedCustomer.notes || ''}
                  onBlur={async (e) => {
                    const newNotes = e.target.value;
                    try {
                      await saveCustomer({ ...selectedCustomer, notes: newNotes });
                      showToast('success', 'Notes Saved', 'Case notes synced to Cloud Firestore.');
                    } catch {
                      showToast('error', 'Error', 'Could not update notes.');
                    }
                  }}
                  placeholder="Record gorilla permits allocated, flight arrangements, private vehicle specs, or dietary needs here..."
                  className="w-full p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0F2744]"
                />
              </div>

              {/* Two-Way Email Confirmation Receipt Status */}
              <div className="p-4 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                <div className="space-y-0.5 flex-1">
                  <div className="font-bold text-[#166534]">
                    Automatic Confirmation Receipt: {selectedCustomer.emailSent ? 'Delivered & Logged' : 'Pending'}
                  </div>
                  <div className="text-[#15803D] text-[11px]">
                    Dispatched from {settings.primaryEmail || 'inquiries@mosmossafaris.com'} with safari itinerary breakdown.
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between">
              <button
                onClick={() => handleDeleteCustomer(selectedCustomer.id, selectedCustomer.fullName)}
                className="text-xs text-red-600 hover:underline font-semibold flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Client Record</span>
              </button>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="px-5 py-2 bg-[#0F2744] text-white text-xs font-semibold rounded-xl hover:bg-[#1E3A5F]"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 2: ADD MANUAL CUSTOMER ----------------- */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-[#CBD5E1] shadow-2xl overflow-hidden my-8">
            <div className="p-5 bg-[#0F2744] text-white flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#D97706]" />
                <span>Register Client / Walk-in Applicant</span>
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-xs font-bold text-white/80 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddCustomerSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold mb-1 text-[#0F2744]">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newCustomerForm.fullName}
                  onChange={(e) => setNewCustomerForm({ ...newCustomerForm, fullName: e.target.value })}
                  placeholder="e.g. Sir Richard Henderson"
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-[#0F2744]">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={newCustomerForm.email}
                    onChange={(e) => setNewCustomerForm({ ...newCustomerForm, email: e.target.value })}
                    placeholder="guest@example.com"
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-[#0F2744]">Phone / WhatsApp</label>
                  <input
                    type="text"
                    value={newCustomerForm.phone}
                    onChange={(e) => setNewCustomerForm({ ...newCustomerForm, phone: e.target.value })}
                    placeholder="+256 700 000 000"
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-[#0F2744]">Service / Safari Interest</label>
                  <input
                    type="text"
                    value={newCustomerForm.serviceRequested}
                    onChange={(e) => setNewCustomerForm({ ...newCustomerForm, serviceRequested: e.target.value })}
                    placeholder="e.g. 7-Day Gorilla & Serengeti"
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-[#0F2744]">Initial Status</label>
                  <select
                    value={newCustomerForm.status}
                    onChange={(e) => setNewCustomerForm({ ...newCustomerForm, status: e.target.value as CustomerStatus })}
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white font-medium"
                  >
                    <option value="Lead">Lead</option>
                    <option value="Active">Active</option>
                    <option value="Pending Review">Pending Review</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Retained">Retained</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1 text-[#0F2744]">Consultant Case Notes</label>
                <textarea
                  rows={3}
                  value={newCustomerForm.notes}
                  onChange={(e) => setNewCustomerForm({ ...newCustomerForm, notes: e.target.value })}
                  placeholder="Record client safari preferences, group size, or special requirements..."
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1]"
                />
              </div>

              <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl flex items-center gap-2.5">
                <input
                  type="checkbox"
                  id="sendEmailCheckbox"
                  checked={newCustomerForm.sendEmailNotification}
                  onChange={(e) => setNewCustomerForm({ ...newCustomerForm, sendEmailNotification: e.target.checked })}
                  className="w-4 h-4 rounded text-[#0F2744]"
                />
                <label htmlFor="sendEmailCheckbox" className="font-semibold text-[#166534] text-xs cursor-pointer">
                  Automatically dispatch official confirmation email to client
                </label>
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#F1F5F9] text-[#475569] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0F2744] hover:bg-[#1E3A5F] text-white font-bold"
                >
                  Register Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 3: EMAIL PREVIEW & RESEND MODAL ----------------- */}
      {emailPreviewCustomer && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full border border-[#CBD5E1] shadow-2xl overflow-hidden my-8">
            <div className="p-5 bg-[#0F2744] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#D97706]" />
                <h3 className="text-sm font-bold text-white">Preview & Dispatch Confirmation Email</h3>
              </div>
              <button onClick={() => setEmailPreviewCustomer(null)} className="text-xs font-bold text-white/80 hover:text-white">✕</button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                <div><strong>Recipient:</strong> {emailPreviewCustomer.fullName || 'Valued Guest'} &lt;{emailPreviewCustomer.email || 'No email'}&gt;</div>
                <div><strong>From:</strong> {settings?.brandName || settings?.businessName || 'MOS MOS Safaris'} &lt;{settings?.primaryEmail || 'inquiries@mosmossafaris.com'}&gt;</div>
                <div><strong>Subject:</strong> Safari Expedition Confirmation & Travel Details — {settings?.businessName || 'MOS MOS Safaris'}</div>
              </div>

              <div>
                <label className="block font-semibold mb-1 text-[#0F2744]">
                  Optional Custom Consultant Note (Appends to the email body)
                </label>
                <textarea
                  rows={3}
                  value={customEmailNote}
                  onChange={(e) => setCustomEmailNote(e.target.value)}
                  placeholder="e.g. We have locked in provisional gorilla permits with UWA for July 14th..."
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1]"
                />
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEmailPreviewCustomer(null)}
                  className="px-4 py-2 rounded-xl bg-[#F1F5F9] text-[#475569] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSendingEmail}
                  onClick={handleResendEmail}
                  className="px-5 py-2 rounded-xl bg-[#0F2744] hover:bg-[#1E3A5F] text-white font-bold flex items-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>{isSendingEmail ? 'Dispatching...' : 'Dispatch Email & Log to DB'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
