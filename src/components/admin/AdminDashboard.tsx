/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * MOS MOS SAFARIS — Complete Executive Admin Dashboard
 * Exact mirror of Sinit Admin Portal with luxury safari adaptation.
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/Toast';
import { 
  Calendar, 
  Mail, 
  Layers, 
  Settings as SettingsIcon, 
  BookOpen, 
  LogOut, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  ExternalLink,
  Save,
  Search,
  CheckSquare,
  Square,
  Shield,
  FileText,
  Users,
  Upload,
  Image as ImageIcon,
  Eye,
  RefreshCw,
  Sparkles,
  ArrowUp,
  ArrowDown,
  X,
  Compass,
  MapPin,
  Bus,
  Star
} from 'lucide-react';
import { 
  Appointment, 
  ContactSubmission, 
  ProgramItem, 
  BlogPost,
  SiteSettings,
  CustomerRecord,
  EmailLog,
  FirebaseHealthStatus
} from '../../types';
import { 
  subscribeToAppointments, 
  updateAppointmentStatus, 
  deleteAppointment,
  clearAllAppointments,
  subscribeToContactSubmissions,
  updateContactStatus,
  deleteContactSubmission,
  clearAllContactSubmissions,
  subscribeToPrograms,
  saveProgram,
  deleteProgram,
  clearAllPrograms,
  subscribeToBlogPosts,
  saveBlogPost,
  deleteBlogPost,
  clearAllBlogPosts,
  getSiteSettings,
  saveSiteSettings,
  subscribeToSiteSettings,
  subscribeToCustomers,
  clearAllCustomers,
  subscribeToEmailLogs,
  clearAllEmailLogs,
  checkFirebaseHealth,
  formatFirebaseError,
  initialSiteSettings
} from '../../services/adminService';
import { compressImageFile } from '../../lib/imageUtils';
import { CustomersTab } from './CustomersTab';
import { EmailLogsTab } from './EmailLogsTab';
import { CmsPackageManager } from './CmsPackageManager';
import { CmsDestinationManager } from './CmsDestinationManager';
import { CmsGalleryManager } from './CmsGalleryManager';
import { CmsTransportManager } from './CmsTransportManager';
import { AdminReviewModerator } from './AdminReviewModerator';
import { AdminSupportChatManager } from './AdminSupportChatManager';
import { AdminMarketingManager } from './AdminMarketingManager';

type TabKey = 'overview' | 'customers' | 'appointments' | 'inquiries' | 'emails' | 'programs' | 'content' | 'blog' | 'tour_cms';
type TourCmsSubTab = 'packages' | 'destinations' | 'gallery' | 'transport' | 'reviews' | 'chat' | 'marketing';

interface AdminDashboardProps {
  onNavigateHome?: () => void;
  onLogout?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigateHome, onLogout }) => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();

  const [currentTab, setCurrentTab] = useState<TabKey>('overview');
  const [tourCmsSubTab, setTourCmsSubTab] = useState<TourCmsSubTab>('packages');

  // Firebase Live Health State
  const [fbStatus, setFbStatus] = useState<FirebaseHealthStatus | null>(null);
  const [checkingFb, setCheckingFb] = useState<boolean>(false);

  // Real-time collections
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [inquiries, setInquiries] = useState<ContactSubmission[]>([]);
  const [programsList, setProgramsList] = useState<ProgramItem[]>([]);
  const [postsList, setPostsList] = useState<BlogPost[]>([]);

  // Editing States
  const [editingProgram, setEditingProgram] = useState<Partial<ProgramItem> | null>(null);
  const [editingPost, setEditingPost] = useState<Partial<BlogPost> | null>(null);
  const [previewingPost, setPreviewingPost] = useState<Partial<BlogPost> | null>(null);
  const [extendingPost, setExtendingPost] = useState<BlogPost | null>(null);
  const [extendHours, setExtendHours] = useState<number>(24);
  const [savingPost, setSavingPost] = useState<boolean>(false);
  
  // Hero Images Addition State
  const [newHeroImageUrl, setNewHeroImageUrl] = useState<string>('');
  const [newHeroImageCaption, setNewHeroImageCaption] = useState<string>('');
  
  // Settings Form State
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(initialSiteSettings);
  const [savingSettings, setSavingSettings] = useState<boolean>(false);

  const runHealthCheck = async () => {
    setCheckingFb(true);
    try {
      const status = await checkFirebaseHealth();
      setFbStatus(status);
    } catch {
      setFbStatus({
        projectId: 'mosmos-61ca4',
        firestoreStatus: 'unreachable',
        message: 'Could not connect to Firestore.',
      });
    } finally {
      setCheckingFb(false);
    }
  };

  // Subscriptions & Health Check on mount
  useEffect(() => {
    runHealthCheck();

    const unsubCust = subscribeToCustomers(setCustomers);
    const unsubEmails = subscribeToEmailLogs(setEmailLogs);
    const unsubAppt = subscribeToAppointments(setAppointments);
    const unsubInq = subscribeToContactSubmissions(setInquiries);
    const unsubProg = subscribeToPrograms(setProgramsList);
    const unsubBlog = subscribeToBlogPosts(setPostsList, true);
    const unsubSettings = subscribeToSiteSettings(setSettingsForm);

    return () => {
      unsubCust();
      unsubEmails();
      unsubAppt();
      unsubInq();
      unsubProg();
      unsubBlog();
      unsubSettings();
    };
  }, []);

  const handleLogoutAction = async () => {
    try {
      localStorage.removeItem('mos_admin_auth');
      await logout();
    } catch {}
    if (onLogout) onLogout();
    else if (onNavigateHome) onNavigateHome();
    else window.location.href = '/';
  };

  // Batch Clean Handlers
  const handleClearAllAppointments = async () => {
    if (appointments.length === 0) {
      showToast('warning', 'No Appointments', 'There are no appointment records to clean.');
      return;
    }
    if (!window.confirm(`Are you sure you want to clean all ${appointments.length} appointment records? This cannot be undone.`)) {
      return;
    }
    try {
      await clearAllAppointments();
      showToast('success', 'Data Cleaned', 'All appointment records have been cleaned successfully.');
    } catch (err: any) {
      showToast('error', 'Clean Failed', err.message || 'Could not clean appointments.');
    }
  };

  const handleClearAllInquiries = async () => {
    if (inquiries.length === 0) {
      showToast('warning', 'No Inquiries', 'There are no contact inquiries to clean.');
      return;
    }
    if (!window.confirm(`Are you sure you want to clean all ${inquiries.length} contact inquiries? This cannot be undone.`)) {
      return;
    }
    try {
      await clearAllContactSubmissions();
      showToast('success', 'Data Cleaned', 'All contact inquiries have been cleaned successfully.');
    } catch (err: any) {
      showToast('error', 'Clean Failed', err.message || 'Could not clean inquiries.');
    }
  };

  const handleClearAllPrograms = async () => {
    if (programsList.length === 0) {
      showToast('warning', 'No Programs', 'There are no safari programs to clean.');
      return;
    }
    if (!window.confirm(`WARNING: Are you sure you want to clean all ${programsList.length} safari programs? This will remove them from the website until recreated.`)) {
      return;
    }
    try {
      await clearAllPrograms();
      showToast('success', 'Data Cleaned', 'All safari programs have been cleaned successfully.');
    } catch (err: any) {
      showToast('error', 'Clean Failed', err.message || 'Could not clean programs.');
    }
  };

  const handleClearAllBlogPosts = async () => {
    if (postsList.length === 0) {
      showToast('warning', 'No Articles', 'There are no articles to clean.');
      return;
    }
    if (!window.confirm(`WARNING: Are you sure you want to clean all ${postsList.length} published articles? This cannot be undone.`)) {
      return;
    }
    try {
      await clearAllBlogPosts();
      showToast('success', 'Data Cleaned', 'All articles have been cleaned successfully.');
    } catch (err: any) {
      showToast('error', 'Clean Failed', err.message || 'Could not clean articles.');
    }
  };

  const handleClearAllOperationalData = async () => {
    const totalCount = customers.length + appointments.length + inquiries.length + emailLogs.length;
    if (totalCount === 0) {
      showToast('warning', 'No Records', 'There are no operational records to clean.');
      return;
    }
    if (!window.confirm(`Are you sure you want to clean all operational data (${customers.length} customers, ${appointments.length} appointments, ${inquiries.length} inquiries, ${emailLogs.length} email logs)? Articles/blog posts and safari packages will NOT be touched.`)) {
      return;
    }
    try {
      await Promise.all([
        clearAllCustomers(),
        clearAllAppointments(),
        clearAllContactSubmissions(),
        clearAllEmailLogs()
      ]);
      showToast('success', 'Data Cleaned', 'All customer records, appointments, inquiries, and email logs have been cleaned.');
    } catch (err: any) {
      showToast('error', 'Clean Failed', err.message || 'Could not clean operational records.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await saveSiteSettings(settingsForm);
      showToast('success', 'Settings Saved', 'Site configuration updated successfully in Cloud Firestore.');
    } catch (err: any) {
      showToast('error', 'Save Failed', err.message || 'Could not update settings in Firestore.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProgram || !editingProgram.name) return;

    try {
      const progToSave: ProgramItem = {
        id: editingProgram.id || editingProgram.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name: editingProgram.name,
        type: (editingProgram.type as any) || 'permanent',
        category: (editingProgram.category as any) || 'economic',
        shortDescription: editingProgram.shortDescription || '',
        fullDescription: editingProgram.fullDescription || '',
        eligibility: Array.isArray(editingProgram.eligibility) ? editingProgram.eligibility : [],
        requirements: Array.isArray(editingProgram.requirements) ? editingProgram.requirements : [],
        documents: Array.isArray(editingProgram.documents) ? editingProgram.documents : [],
        active: editingProgram.active ?? true,
        isPopular: editingProgram.isPopular ?? false,
        order: editingProgram.order || 1,
      };

      await saveProgram(progToSave);
      setEditingProgram(null);
      showToast('success', 'Program Saved', `Safari Program "${progToSave.name}" updated successfully.`);
    } catch (err: any) {
      showToast('error', 'Error', err.message || 'Failed to save program.');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, onComplete: (dataUrl: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) {
      showToast('error', 'File Too Large', 'Please select an image smaller than 12MB.');
      return;
    }
    try {
      showToast('info', 'Optimizing Image', 'Compressing image for fast performance across devices...');
      const compressed = await compressImageFile(file, 1280, 0.82);
      onComplete(compressed);
      showToast('success', 'Image Ready', 'Image optimized and attached successfully.');
    } catch (err: any) {
      showToast('error', 'Image Error', err.message || 'Could not process image.');
    }
  };

  const handleAddHeroSlide = () => {
    if (!newHeroImageUrl.trim()) {
      showToast('error', 'Image Required', 'Please choose a file or enter an image URL.');
      return;
    }
    const currentList = settingsForm.heroImages || [];
    const updated = [...currentList, { url: newHeroImageUrl.trim(), caption: newHeroImageCaption.trim() }];
    setSettingsForm({ ...settingsForm, heroImages: updated });
    setNewHeroImageUrl('');
    setNewHeroImageCaption('');
    showToast('success', 'Slide Added', 'Hero slide added. Click "Save Settings" to make it live.');
  };

  const handleRemoveHeroSlide = (index: number) => {
    const currentList = settingsForm.heroImages || [];
    const updated = currentList.filter((_, i) => i !== index);
    setSettingsForm({ ...settingsForm, heroImages: updated });
    showToast('info', 'Slide Removed', 'Hero slide removed. Click "Save Settings" to make it live.');
  };

  const handleMoveHeroSlide = (index: number, direction: 'up' | 'down') => {
    const currentList = [...(settingsForm.heroImages || [])];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentList.length) return;
    const temp = currentList[index];
    currentList[index] = currentList[targetIndex];
    currentList[targetIndex] = temp;
    setSettingsForm({ ...settingsForm, heroImages: currentList });
  };

  const handleExtendHomepageDuration = async (post: BlogPost, hoursToAdd: number) => {
    try {
      const updatedPost: BlogPost = {
        ...post,
        publishedAt: new Date().toISOString(),
        homepageDurationHours: hoursToAdd,
        featuredOnHomepage: true,
        status: 'published',
        updatedAt: new Date().toISOString(),
      };
      await saveBlogPost(updatedPost);
      setExtendingPost(null);
      showToast('success', 'Spotlight Extended', `Article "${post.title}" is now featured on the homepage for ${hoursToAdd} hours.`);
    } catch {
      showToast('error', 'Error', 'Failed to update homepage duration.');
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost || !editingPost.title) return;

    setSavingPost(true);
    try {
      const isPublished = (editingPost as any).published !== false && editingPost.status !== 'draft';
      const now = new Date().toISOString();
      const slug = editingPost.slug || editingPost.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const id = editingPost.id || slug;
      
      const postToSave: BlogPost = {
        id,
        title: editingPost.title.trim(),
        slug,
        excerpt: editingPost.excerpt?.trim() || '',
        content: editingPost.content?.trim() || '',
        category: editingPost.category?.trim() || 'Safari Field Notes',
        tags: Array.isArray(editingPost.tags) ? editingPost.tags : [],
        status: isPublished ? 'published' : 'draft',
        publishedAt: isPublished ? (editingPost.publishedAt || now) : '',
        homepageDurationHours: Number(editingPost.homepageDurationHours) || 24,
        featuredOnHomepage: editingPost.featuredOnHomepage !== false,
        author: editingPost.author?.trim() || settingsForm.consultantName || 'Senior Safari Architect',
        readingTimeMinutes: editingPost.readingTimeMinutes || 4,
        featuredImage: editingPost.featuredImage?.trim() || 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=90',
        updatedAt: now,
      };

      await saveBlogPost(postToSave);
      setEditingPost(null);
      setPreviewingPost(null);
      showToast('success', 'Article Published', `Article "${postToSave.title}" saved to Cloud Firestore and is live across all devices.`);
    } catch (err: any) {
      showToast('error', 'Publish Failed', err.message || 'Failed to save article.');
    } finally {
      setSavingPost(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#F1F5F9] text-[#1E293B]">
      {/* Admin Top Navigation */}
      <header className="bg-[#0F2744] text-white border-b border-[#1E3A5F] sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 h-12 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#D97706] text-white flex items-center justify-center font-bold shadow-xs shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs tracking-wide text-[#F8FAFC]">MOS MOS Admin</span>
              <span className="hidden sm:inline-block text-[9px] bg-[#1E3A5F] text-[#34D399] px-2 py-0.5 rounded font-mono font-semibold">
                {user?.email || 'admin'}
              </span>
              {fbStatus && fbStatus.firestoreStatus === 'connected' && (
                <span className="hidden md:inline-flex items-center gap-1 text-[9px] bg-[#064E3B] text-[#34D399] px-2 py-0.5 rounded font-mono font-bold">
                  ● Firestore Live
                </span>
              )}
              {fbStatus && fbStatus.firestoreStatus !== 'connected' && (
                <span className="hidden md:inline-flex items-center gap-1 text-[9px] bg-[#78350F] text-[#FCD34D] px-2 py-0.5 rounded font-mono font-bold">
                  ⚠️ Firestore Connecting
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => {
                if (onNavigateHome) onNavigateHome();
                else window.location.href = '/';
              }}
              className="text-[11px] text-[#CBD5E1] hover:text-white flex items-center gap-1 transition-colors px-2 py-1 rounded hover:bg-[#1E3A5F] cursor-pointer"
            >
              <ExternalLink className="w-3 h-3" />
              <span className="hidden sm:inline">Public Site</span>
            </button>
            <button
              onClick={handleLogoutAction}
              className="px-2.5 py-1 rounded-md bg-[#991B1B]/80 hover:bg-[#991B1B] text-white text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Tab Strip */}
        <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 flex overflow-x-auto text-[11px] font-semibold gap-0.5 border-t border-[#1E3A5F]/50 scrollbar-none">
          <button
            onClick={() => setCurrentTab('overview')}
            className={`py-2 px-3 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
              currentTab === 'overview'
                ? 'border-[#D97706] text-[#D97706] bg-[#1E3A5F]/30'
                : 'border-transparent text-[#94A3B8] hover:text-white'
            }`}
          >
            Overview
          </button>
          
          <button
            onClick={() => setCurrentTab('customers')}
            className={`py-2 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              currentTab === 'customers'
                ? 'border-[#D97706] text-[#D97706] bg-[#1E3A5F]/30'
                : 'border-transparent text-[#94A3B8] hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Customers</span>
            <span className="w-4 h-4 rounded-full bg-[#D97706] text-white text-[9px] flex items-center justify-center font-bold">
              {customers.length}
            </span>
          </button>

          <button
            onClick={() => setCurrentTab('appointments')}
            className={`py-2 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              currentTab === 'appointments'
                ? 'border-[#D97706] text-[#D97706] bg-[#1E3A5F]/30'
                : 'border-transparent text-[#94A3B8] hover:text-white'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Consultations</span>
            {appointments.filter((a) => a.status === 'new' || a.status === 'New').length > 0 && (
              <span className="w-4 h-4 rounded-full bg-[#D97706] text-white text-[9px] flex items-center justify-center font-bold">
                {appointments.filter((a) => a.status === 'new' || a.status === 'New').length}
              </span>
            )}
          </button>

          <button
            onClick={() => setCurrentTab('inquiries')}
            className={`py-2 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              currentTab === 'inquiries'
                ? 'border-[#D97706] text-[#D97706] bg-[#1E3A5F]/30'
                : 'border-transparent text-[#94A3B8] hover:text-white'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Inquiries</span>
            {inquiries.filter((i) => i.status === 'new' || i.status === 'New').length > 0 && (
              <span className="w-4 h-4 rounded-full bg-[#34D399] text-[#0F2744] text-[9px] flex items-center justify-center font-bold">
                {inquiries.filter((i) => i.status === 'new' || i.status === 'New').length}
              </span>
            )}
          </button>

          <button
            onClick={() => setCurrentTab('emails')}
            className={`py-2 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              currentTab === 'emails'
                ? 'border-[#D97706] text-[#D97706] bg-[#1E3A5F]/30'
                : 'border-transparent text-[#94A3B8] hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Email Audit</span>
            {emailLogs.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-[#3B82F6] text-white text-[9px] flex items-center justify-center font-bold">
                {emailLogs.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setCurrentTab('programs')}
            className={`py-2 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              currentTab === 'programs'
                ? 'border-[#D97706] text-[#D97706] bg-[#1E3A5F]/30'
                : 'border-transparent text-[#94A3B8] hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Safari Programs ({programsList.length})</span>
          </button>

          <button
            onClick={() => setCurrentTab('blog')}
            className={`py-2 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              currentTab === 'blog'
                ? 'border-[#D97706] text-[#D97706] bg-[#1E3A5F]/30'
                : 'border-transparent text-[#94A3B8] hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Articles ({postsList.length})</span>
          </button>

          <button
            onClick={() => setCurrentTab('content')}
            className={`py-2 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              currentTab === 'content'
                ? 'border-[#D97706] text-[#D97706] bg-[#1E3A5F]/30'
                : 'border-transparent text-[#94A3B8] hover:text-white'
            }`}
          >
            <SettingsIcon className="w-3.5 h-3.5" />
            <span>Settings & Hero CMS</span>
          </button>

          {/* Safari Inventory & Logistics CMS Tab */}
          <button
            onClick={() => setCurrentTab('tour_cms')}
            className={`py-2 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
              currentTab === 'tour_cms'
                ? 'border-[#34D399] text-[#34D399] bg-[#1E3A5F]/30'
                : 'border-transparent text-[#94A3B8] hover:text-[#34D399]'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Tour Logistics CMS</span>
          </button>
        </div>
      </header>

      {/* Firebase Backend Diagnostic & Health Alert Bar */}
      {fbStatus && fbStatus.firestoreStatus !== 'connected' && (
        <div className="bg-[#FFFBEB] border-b border-[#FCD34D] p-3.5 sm:px-6">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-[#92400E]">
                  Cloud Firestore Database Live Sync Notice
                </p>
                <p className="text-[#B45309] text-[11px] mt-0.5 leading-relaxed">
                  {fbStatus.message} Operating with ultra-fast local state and cache synchronization.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={checkingFb}
              onClick={runHealthCheck}
              className="px-3 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-[#0F2744] hover:bg-[#F1F5F9] font-semibold text-[11px] flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 text-[#0F2744] ${checkingFb ? 'animate-spin' : ''}`} />
              <span>{checkingFb ? 'Checking...' : 'Re-check Connection'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Tab Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* OVERVIEW TAB */}
        {currentTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
              <div>
                <h2 className="text-lg font-bold text-[#0F2744]">Operations & Safari Client Activity Overview</h2>
                <p className="text-xs text-[#64748B] mt-0.5">Real-time snapshot of registered customers, consultations, inquiries, and automated dispatch logs.</p>
              </div>
              <button
                onClick={handleClearAllOperationalData}
                disabled={(customers.length + appointments.length + inquiries.length + emailLogs.length) === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
                title="Clean All Operational Data (Leaves Articles & Safari Packages Safe)"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
                <span>Clean All Operational Data</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div 
                onClick={() => setCurrentTab('customers')}
                className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm hover:border-[#D97706] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
                    Total Customers
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-[#D97706]/10 text-[#D97706] flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-[#0F2744] mt-2">
                  {customers.length}
                </div>
                <div className="text-[11px] text-[#D97706] font-semibold mt-1">
                  Registered Clients & Leads →
                </div>
              </div>

              <div 
                onClick={() => setCurrentTab('appointments')}
                className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm hover:border-[#D97706] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
                    Consultations
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-[#0F2744]/10 text-[#0F2744] flex items-center justify-center">
                    <Calendar className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-[#0F2744] mt-2">
                  {appointments.length}
                </div>
                <div className="text-[11px] text-[#64748B] mt-1">
                  {appointments.filter((a) => a.status === 'new' || a.status === 'New').length} pending review
                </div>
              </div>

              <div 
                onClick={() => setCurrentTab('inquiries')}
                className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm hover:border-[#D97706] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
                    Inquiries
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-[#2D6A4F]/10 text-[#2D6A4F] flex items-center justify-center">
                    <Mail className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-[#0F2744] mt-2">
                  {inquiries.length}
                </div>
                <div className="text-[11px] text-[#64748B] mt-1">
                  {inquiries.filter((i) => i.status === 'new' || i.status === 'New').length} new messages
                </div>
              </div>

              <div 
                onClick={() => setCurrentTab('emails')}
                className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm hover:border-[#D97706] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
                    Auto-Emails Sent
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center">
                    <Shield className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-[#0F2744] mt-2">
                  {emailLogs.length}
                </div>
                <div className="text-[11px] text-[#2563EB] font-semibold mt-1">
                  Spacemail Dispatch Active
                </div>
              </div>

              <div 
                onClick={() => setCurrentTab('programs')}
                className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm hover:border-[#D97706] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
                    Safari Programs
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-[#334155]/10 text-[#334155] flex items-center justify-center">
                    <Layers className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-[#0F2744] mt-2">
                  {programsList.filter((p) => p.active !== false).length}
                </div>
                <div className="text-[11px] text-[#64748B] mt-1">
                  Expedition Packages
                </div>
              </div>
            </div>

            {/* Customers Quick Table in Overview */}
            <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-[#0F2744]">Recently Registered Customers & Safari Travelers</h3>
                  <p className="text-xs text-[#64748B]">Auto-synced from consultations, bookings & safari inquiries</p>
                </div>
                <button
                  onClick={() => setCurrentTab('customers')}
                  className="text-xs text-[#D97706] hover:underline font-bold cursor-pointer"
                >
                  View Full Customers Directory ({customers.length}) →
                </button>
              </div>

              {customers.length === 0 ? (
                <div className="text-xs text-[#64748B] py-6 text-center">No customer records in database yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F8FAFC] text-[10px] uppercase font-bold text-[#64748B]">
                      <tr>
                        <th className="py-2.5 px-3">Name</th>
                        <th className="py-2.5 px-3">Email & Phone</th>
                        <th className="py-2.5 px-3">Safari / Request</th>
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F5F9]">
                      {customers.slice(0, 5).map((c) => (
                        <tr key={c.id} className="hover:bg-[#F8FAFC]">
                          <td className="py-2.5 px-3 font-bold text-[#0F2744]">{c.fullName}</td>
                          <td className="py-2.5 px-3 text-[#64748B]">{c.email} • {c.phone}</td>
                          <td className="py-2.5 px-3 font-medium text-[#0F2744]">{c.serviceRequested || c.programOfInterest || 'Custom Safari'}</td>
                          <td className="py-2.5 px-3 text-[#64748B]">{c.preferredDate || new Date(c.createdAt).toLocaleDateString()}</td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FEF3C7] text-[#92400E]">
                              {c.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              onClick={() => setCurrentTab('customers')}
                              className="text-[11px] font-semibold text-[#0F2744] hover:text-[#D97706] cursor-pointer"
                            >
                              Manage File →
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Recent Appointments & Inquiries */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Appointments */}
              <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-[#0F2744]">Recent Consultation Requests</h3>
                  <button
                    onClick={() => setCurrentTab('appointments')}
                    className="text-xs text-[#D97706] hover:underline font-semibold cursor-pointer"
                  >
                    View All
                  </button>
                </div>

                {appointments.length === 0 ? (
                  <div className="text-xs text-[#64748B] py-6 text-center">No consultation requests recorded yet.</div>
                ) : (
                  <div className="space-y-3">
                    {appointments.slice(0, 4).map((appt) => (
                      <div
                        key={appt.id}
                        className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-bold text-[#0F2744]">{appt.fullName}</div>
                          <div className="text-[#64748B]">{appt.service} • {appt.preferredDate}</div>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          appt.status === 'new' || appt.status === 'New'
                            ? 'bg-[#FEF3C7] text-[#92400E]'
                            : appt.status === 'confirmed' || appt.status === 'Confirmed'
                            ? 'bg-[#D1FAE5] text-[#065F46]'
                            : 'bg-[#E2E8F0] text-[#475569]'
                        }`}>
                          {appt.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Inquiries */}
              <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-[#0F2744]">Recent Safari Submissions</h3>
                  <button
                    onClick={() => setCurrentTab('inquiries')}
                    className="text-xs text-[#D97706] hover:underline font-semibold cursor-pointer"
                  >
                    View All
                  </button>
                </div>

                {inquiries.length === 0 ? (
                  <div className="text-xs text-[#64748B] py-6 text-center">No contact inquiries recorded yet.</div>
                ) : (
                  <div className="space-y-3">
                    {inquiries.slice(0, 4).map((inq) => (
                      <div
                        key={inq.id}
                        className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-bold text-[#0F2744]">{inq.fullName}</div>
                          <div className="text-[#64748B] truncate max-w-xs">{inq.subject}</div>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          inq.status === 'new' || inq.status === 'New'
                            ? 'bg-[#D1FAE5] text-[#065F46]'
                            : 'bg-[#E2E8F0] text-[#475569]'
                        }`}>
                          {inq.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* CUSTOMERS TAB */}
        {currentTab === 'customers' && (
          <CustomersTab 
            customers={customers} 
            settings={settingsForm} 
            showToast={showToast} 
          />
        )}

        {/* EMAIL AUDIT LOG TAB */}
        {currentTab === 'emails' && (
          <EmailLogsTab 
            logs={emailLogs} 
            settings={settingsForm} 
            showToast={showToast} 
          />
        )}

        {/* APPOINTMENTS TAB */}
        {currentTab === 'appointments' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#0F2744]">Safari Consultation & Scheduling Requests</h2>
                <p className="text-xs text-[#64748B]">Manage expedition briefings, primate trekking consultations, and private safari requests.</p>
              </div>

              <button
                onClick={handleClearAllAppointments}
                disabled={appointments.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                title="Clean All Appointments"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-600" />
                <span>Clean All Data</span>
              </button>
            </div>

            {appointments.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl border border-[#E2E8F0] text-center text-xs text-[#64748B]">
                No appointments in database.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm">
                <div className="divide-y divide-[#E2E8F0]">
                  {appointments.map((appt) => (
                    <div key={appt.id} className="p-6 hover:bg-[#F8FAFC] transition-colors space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded mr-2 ${
                            String(appt.status || 'new').toLowerCase() === 'new'
                              ? 'bg-[#FEF3C7] text-[#92400E]'
                              : String(appt.status || '').toLowerCase() === 'confirmed'
                              ? 'bg-[#D1FAE5] text-[#065F46]'
                              : String(appt.status || '').toLowerCase() === 'completed'
                              ? 'bg-[#DBEAFE] text-[#1E40AF]'
                              : 'bg-[#FEE2E2] text-[#991B1B]'
                          }`}>
                            {appt.status}
                          </span>
                          <span className="font-bold text-sm text-[#0F2744]">{appt.fullName}</span>
                          <span className="text-xs text-[#64748B] ml-2">({appt.service})</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={appt.status}
                            onChange={(e) => updateAppointmentStatus(appt.id, e.target.value as any)}
                            className="text-xs px-2.5 py-1 rounded-lg border border-[#CBD5E1] bg-white font-medium cursor-pointer"
                          >
                            <option value="new">New</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                          <button
                            onClick={() => {
                              if (confirm('Delete this appointment record?')) {
                                deleteAppointment(appt.id);
                              }
                            }}
                            className="p-1.5 text-[#94A3B8] hover:text-[#991B1B] rounded-lg transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]">
                        <div>
                          <strong className="text-[#0F2744]">Method:</strong> {appt.meetingMethod}
                        </div>
                        <div>
                          <strong className="text-[#0F2744]">Requested Date:</strong> {appt.preferredDate} ({appt.preferredTime})
                        </div>
                        <div>
                          <strong className="text-[#0F2744]">Contact:</strong> {appt.phone} • {appt.email}
                        </div>
                      </div>

                      {appt.notes && (
                        <div className="text-xs text-[#475569] bg-white p-3 rounded-lg border border-[#E2E8F0]">
                          <strong>Client Notes:</strong> {appt.notes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* INQUIRIES TAB */}
        {currentTab === 'inquiries' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#0F2744]">Contact & Custom Safari Inquiries</h2>
                <p className="text-xs text-[#64748B]">Messages received from the contact and safari quote forms.</p>
              </div>

              <button
                onClick={handleClearAllInquiries}
                disabled={inquiries.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                title="Clean All Inquiries"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-600" />
                <span>Clean All Data</span>
              </button>
            </div>

            {inquiries.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl border border-[#E2E8F0] text-center text-xs text-[#64748B]">
                No contact inquiries in database.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm divide-y divide-[#E2E8F0]">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="p-6 hover:bg-[#F8FAFC] transition-colors space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                          String(inq.status || 'new').toLowerCase() === 'new'
                            ? 'bg-[#D1FAE5] text-[#065F46]'
                            : String(inq.status || '').toLowerCase() === 'responded'
                            ? 'bg-[#DBEAFE] text-[#1E40AF]'
                            : 'bg-[#E2E8F0] text-[#475569]'
                        }`}>
                          {inq.status}
                        </span>
                        <span className="font-bold text-sm text-[#0F2744]">{inq.fullName}</span>
                        <span className="text-xs text-[#64748B]">({inq.email} • {inq.phone})</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={inq.status}
                          onChange={(e) => updateContactStatus(inq.id, e.target.value as any)}
                          className="text-xs px-2.5 py-1 rounded-lg border border-[#CBD5E1] bg-white font-medium cursor-pointer"
                        >
                          <option value="new">New</option>
                          <option value="responded">Responded</option>
                          <option value="archived">Archived</option>
                        </select>
                        <button
                          onClick={() => {
                            if (confirm('Delete this inquiry?')) {
                              deleteContactSubmission(inq.id);
                            }
                          }}
                          className="p-1.5 text-[#94A3B8] hover:text-[#991B1B] rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="text-xs font-semibold text-[#0F2744]">
                      Subject: {inq.subject}
                    </div>

                    <div className="text-xs text-[#475569] bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0] leading-relaxed">
                      {inq.message}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROGRAMS TAB (SAFARI PACKAGES) */}
        {currentTab === 'programs' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#0F2744]">Safari Expeditions & Programs Management</h2>
                <p className="text-xs text-[#64748B]">Create, edit, or adjust safari package specifications, itineraries, and inclusions.</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleClearAllPrograms}
                  disabled={programsList.length === 0}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  title="Clean All Programs"
                >
                  <Trash2 className="w-4 h-4 text-red-600" />
                  <span>Clean All Data</span>
                </button>
                <button
                  onClick={() => setEditingProgram({
                    name: '',
                    type: 'permanent',
                    category: 'economic',
                    shortDescription: '',
                    fullDescription: '',
                    eligibility: [],
                    requirements: [],
                    documents: [],
                    active: true,
                    isPopular: false,
                  })}
                  className="px-4 py-2 rounded-xl bg-[#0F2744] hover:bg-[#1E3A5F] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Safari Program</span>
                </button>
              </div>
            </div>

            {/* Modal / Form for editing program */}
            {editingProgram && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-[#E2E8F0] my-8 max-h-[90vh] overflow-y-auto">
                  <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
                    <h3 className="text-lg font-bold text-[#0F2744]">
                      {editingProgram.id ? 'Edit Safari Program' : 'Create New Safari Program'}
                    </h3>
                    <button
                      onClick={() => setEditingProgram(null)}
                      className="w-8 h-8 rounded-full bg-[#F1F5F9] text-[#64748B] flex items-center justify-center cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  <form onSubmit={handleSaveProgram} className="space-y-4 py-4 text-xs">
                    <div>
                      <label className="block font-semibold mb-1">Program / Expedition Name *</label>
                      <input
                        type="text"
                        required
                        value={editingProgram.name || ''}
                        onChange={(e) => setEditingProgram({ ...editingProgram, name: e.target.value })}
                        placeholder="e.g. 5-Day Bwindi Gorillas & Queen Elizabeth Wildlife"
                        className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold mb-1">Safari Category *</label>
                        <select
                          value={editingProgram.category || 'economic'}
                          onChange={(e) => setEditingProgram({ ...editingProgram, category: e.target.value as any })}
                          className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] cursor-pointer"
                        >
                          <option value="economic">Primate Trekking (Gorillas & Chimps)</option>
                          <option value="family">Classic Savanna Safari & Big Five</option>
                          <option value="refugee">Luxury Flying Safari & Helicopter Tours</option>
                          <option value="visitor">Cultural & Birdwatching Expeditions</option>
                          <option value="student">Cross-Border Safari (Uganda & Kenya)</option>
                          <option value="work">Mountaineering (Rwenzori / Kilimanjaro)</option>
                          <option value="other">Bespoke Private Itinerary</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold mb-1">Expedition Type *</label>
                        <select
                          value={editingProgram.type || 'permanent'}
                          onChange={(e) => setEditingProgram({ ...editingProgram, type: e.target.value as any })}
                          className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] cursor-pointer"
                        >
                          <option value="permanent">Guided Luxury Lodge Safari</option>
                          <option value="temporary">Adventure Camping & Glamping</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">Short Summary *</label>
                      <textarea
                        rows={2}
                        value={editingProgram.shortDescription || ''}
                        onChange={(e) => setEditingProgram({ ...editingProgram, shortDescription: e.target.value })}
                        placeholder="Concise overview of this safari package..."
                        className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1]"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">Full Detailed Itinerary & Description</label>
                      <textarea
                        rows={4}
                        value={editingProgram.fullDescription || ''}
                        onChange={(e) => setEditingProgram({ ...editingProgram, fullDescription: e.target.value })}
                        placeholder="Day-by-day expedition details, highlights, accommodations..."
                        className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1]"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">Inclusions & Highlights (One per line)</label>
                      <textarea
                        rows={3}
                        value={(editingProgram.eligibility || []).join('\n')}
                        onChange={(e) => setEditingProgram({
                          ...editingProgram,
                          eligibility: e.target.value.split('\n').filter(Boolean)
                        })}
                        placeholder="e.g. Gorilla Trekking Permit included ($800)&#10;Full board luxury lodge accommodation&#10;Private 4x4 Safari Land Cruiser with pop-up roof"
                        className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1]"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">Requirements & Preparation (One per line)</label>
                      <textarea
                        rows={3}
                        value={(editingProgram.requirements || []).join('\n')}
                        onChange={(e) => setEditingProgram({
                          ...editingProgram,
                          requirements: e.target.value.split('\n').filter(Boolean)
                        })}
                        placeholder="e.g. Yellow Fever Vaccination Card&#10;Sturdy hiking boots and rain poncho&#10;Valid passport (minimum 6 months validity)"
                        className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1]"
                      />
                    </div>

                    <div className="flex items-center gap-6 pt-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingProgram.active ?? true}
                          onChange={(e) => setEditingProgram({ ...editingProgram, active: e.target.checked })}
                          className="w-4 h-4 rounded text-[#0F2744]"
                        />
                        <span>Active on Website</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingProgram.isPopular ?? false}
                          onChange={(e) => setEditingProgram({ ...editingProgram, isPopular: e.target.checked })}
                          className="w-4 h-4 rounded text-[#D97706]"
                        />
                        <span>Feature as Spotlight Safari</span>
                      </label>
                    </div>

                    <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setEditingProgram(null)}
                        className="px-4 py-2 rounded-xl bg-[#F1F5F9] text-[#475569] font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-[#0F2744] hover:bg-[#1E3A5F] text-white font-semibold cursor-pointer"
                      >
                        Save Program
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Programs List Table */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] uppercase tracking-wider font-semibold">
                    <th className="p-4">Safari Name</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {programsList.map((prog) => (
                    <tr key={prog.id} className="hover:bg-[#F8FAFC]">
                      <td className="p-4 font-bold text-[#0F2744]">
                        {prog.name}
                        {prog.isPopular && (
                          <span className="ml-2 text-[10px] bg-[#FEF3C7] text-[#92400E] px-1.5 py-0.5 rounded font-normal">
                            Spotlight
                          </span>
                        )}
                      </td>
                      <td className="p-4 capitalize">{prog.category}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          prog.active ? 'bg-[#D1FAE5] text-[#065F46]' : 'bg-[#FEE2E2] text-[#991B1B]'
                        }`}>
                          {prog.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => setEditingProgram(prog)}
                          className="p-1 text-[#0F2744] hover:text-[#D97706] cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete program "${prog.name}"?`)) {
                              deleteProgram(prog.id);
                            }
                          }}
                          className="p-1 text-[#94A3B8] hover:text-[#991B1B] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BLOG / ARTICLES TAB */}
        {currentTab === 'blog' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
              <div>
                <h2 className="text-lg font-bold text-[#0F2744]">Safari Travel Guides & Field Notes CMS</h2>
                <p className="text-xs text-[#64748B]">
                  Create, edit, publish and manage safari field articles. Newly published articles are automatically featured on the homepage for your specified duration in hours.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleClearAllBlogPosts}
                  disabled={postsList.length === 0}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  title="Clean All Articles"
                >
                  <Trash2 className="w-4 h-4 text-red-600" />
                  <span>Clean All Data</span>
                </button>
                <button
                  onClick={() => setEditingPost({
                    title: '',
                    slug: '',
                    excerpt: '',
                    content: '',
                    category: 'Safari Field Notes',
                    tags: ['Gorilla Trekking', 'Bwindi', 'Safari Guide'],
                    status: 'published',
                    publishedAt: new Date().toISOString(),
                    author: settingsForm.consultantName || 'Senior Safari Architect',
                    readingTimeMinutes: 5,
                    featuredImage: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=90',
                  })}
                  className="px-4 py-2 rounded-xl bg-[#0F2744] hover:bg-[#1E3A5F] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#D97706]" />
                  <span>Write New Article</span>
                </button>
              </div>
            </div>

            {editingPost && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-[#E2E8F0] my-8 max-h-[90vh] overflow-y-auto">
                  <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
                    <div>
                      <h3 className="text-lg font-bold text-[#0F2744]">
                        {editingPost.id ? 'Edit Safari Article' : 'Write New Safari Article'}
                      </h3>
                      <p className="text-[11px] text-[#64748B]">
                        Live updates will sync to Cloud Firestore and appear on the public website automatically.
                      </p>
                    </div>
                    <button
                      onClick={() => setEditingPost(null)}
                      className="w-8 h-8 rounded-full bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0] flex items-center justify-center font-bold cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  <form onSubmit={handleSavePost} className="space-y-4 py-4 text-xs">
                    <div>
                      <label className="block font-semibold mb-1 text-[#0F2744]">Article Title *</label>
                      <input
                        type="text"
                        required
                        value={editingPost.title || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingPost({ 
                            ...editingPost, 
                            title: val,
                            slug: val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
                          });
                        }}
                        placeholder="e.g. The Ultimate Guide to Gorilla Trekking in Bwindi Impenetrable Forest"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0F2744]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold mb-1 text-[#0F2744]">Category</label>
                        <input
                          type="text"
                          value={editingPost.category || ''}
                          onChange={(e) => setEditingPost({ ...editingPost, category: e.target.value })}
                          placeholder="e.g. Safari Field Notes, Wildlife Conservation, Travel Tips"
                          className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1]"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold mb-1 text-[#0F2744]">Author Name</label>
                        <input
                          type="text"
                          value={editingPost.author || ''}
                          onChange={(e) => setEditingPost({ ...editingPost, author: e.target.value })}
                          placeholder="Senior Safari Architect"
                          className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold mb-1 text-[#0F2744]">Status</label>
                        <select
                          value={editingPost.status || 'published'}
                          onChange={(e) => {
                            const newStatus = e.target.value as 'published' | 'draft';
                            setEditingPost({
                              ...editingPost,
                              status: newStatus,
                              publishedAt: newStatus === 'published' && !editingPost.publishedAt ? new Date().toISOString() : editingPost.publishedAt
                            });
                          }}
                          className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white font-medium cursor-pointer"
                        >
                          <option value="published">Published (Visible on Website)</option>
                          <option value="draft">Draft (Hidden Privately)</option>
                        </select>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="font-semibold text-[#0F2744]">Publication Timestamp (UTC)</label>
                          <button
                            type="button"
                            onClick={() => setEditingPost({ ...editingPost, publishedAt: new Date().toISOString() })}
                            className="text-[10px] text-[#D97706] hover:underline font-semibold cursor-pointer"
                          >
                            Set to Current Time
                          </button>
                        </div>
                        <input
                          type="text"
                          value={editingPost.publishedAt || ''}
                          onChange={(e) => setEditingPost({ ...editingPost, publishedAt: e.target.value })}
                          placeholder="YYYY-MM-DDTHH:mm:ss.sssZ"
                          className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1] font-mono text-[11px]"
                        />
                      </div>
                    </div>

                    {/* Image Upload: File from device OR URL OR Safari Presets */}
                    <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-[#E2E8F0] space-y-3">
                      <label className="block font-bold text-xs text-[#0F2744]">
                        Featured Photograph / Wilderness Image *
                      </label>
                      
                      {/* Image Preview if available */}
                      {editingPost.featuredImage && (
                        <div className="relative w-full h-44 rounded-xl overflow-hidden border border-[#CBD5E1] bg-white flex items-center justify-center">
                          <img 
                            src={editingPost.featuredImage} 
                            alt="Article preview" 
                            className="w-full h-full object-cover" 
                          />
                          <button
                            type="button"
                            onClick={() => setEditingPost({ ...editingPost, featuredImage: '' })}
                            className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white hover:bg-black text-xs font-bold cursor-pointer"
                            title="Remove Image"
                          >
                            ✕
                          </button>
                        </div>
                      )}

                      {/* File Upload from Device */}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <label className="px-4 py-2.5 rounded-xl bg-[#0F2744] hover:bg-[#1E3A5F] text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors shrink-0">
                          <Upload className="w-4 h-4 text-[#D97706]" />
                          <span>Select Image from Device</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleFileUpload(e, (dataUrl) => setEditingPost({ ...editingPost, featuredImage: dataUrl }))}
                          />
                        </label>
                        <span className="text-[11px] text-[#64748B] text-center sm:text-left">
                          Supports PNG, JPG, WebP up to 12MB. Optimized automatically before upload.
                        </span>
                      </div>

                      {/* Or enter Image URL */}
                      <div>
                        <span className="text-[10px] text-[#64748B] block mb-1">Or paste custom image URL:</span>
                        <input
                          type="url"
                          value={editingPost.featuredImage || ''}
                          onChange={(e) => setEditingPost({ ...editingPost, featuredImage: e.target.value })}
                          placeholder="https://images.unsplash.com/..."
                          className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-[11px] bg-white"
                        />
                      </div>
                      
                      {/* Quick Select African Safari Presets */}
                      <div>
                        <span className="text-[10px] text-[#64748B] block mb-1">Or select verified safari photograph presets:</span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px]">
                          <button
                            type="button"
                            onClick={() => setEditingPost({ ...editingPost, featuredImage: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=90' })}
                            className="p-1.5 rounded-lg border border-[#CBD5E1] text-left hover:border-[#D97706] truncate bg-white cursor-pointer"
                          >
                            🦁 Serengeti Lion
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPost({ ...editingPost, featuredImage: 'https://images.unsplash.com/photo-1534177616072-ef7dc120449d?auto=format&fit=crop&w=1200&q=90' })}
                            className="p-1.5 rounded-lg border border-[#CBD5E1] text-left hover:border-[#D97706] truncate bg-white cursor-pointer"
                          >
                            🦍 Mountain Gorilla
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPost({ ...editingPost, featuredImage: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1200&q=90' })}
                            className="p-1.5 rounded-lg border border-[#CBD5E1] text-left hover:border-[#D97706] truncate bg-white cursor-pointer"
                          >
                            🌅 Savanna Sunset
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPost({ ...editingPost, featuredImage: 'https://images.unsplash.com/photo-1551009175-8a68da93d5f9?auto=format&fit=crop&w=1200&q=90' })}
                            className="p-1.5 rounded-lg border border-[#CBD5E1] text-left hover:border-[#D97706] truncate bg-white cursor-pointer"
                          >
                            🐘 African Elephants
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* HOMEPAGE DISPLAY DURATION IN HOURS */}
                    <div className="bg-[#FEF3C7]/40 border border-[#FDE68A] p-4 rounded-2xl space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="font-bold text-xs text-[#92400E] flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-[#D97706]" />
                          <span>Homepage Spotlight Duration (in Hours) *</span>
                        </label>
                        <span className="text-[11px] font-bold text-[#D97706] bg-white px-2 py-0.5 rounded-full border border-[#FDE68A]">
                          {editingPost.homepageDurationHours || 24} Hours Selected
                        </span>
                      </div>
                      <p className="text-[11px] text-[#78350F] leading-relaxed">
                        Specify how many <strong>HOURS</strong> this article should be prominently featured on the homepage. When this duration expires, it automatically stops appearing on the homepage spotlight, but <strong>remains permanently accessible on the Safari Articles page</strong>.
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {[24, 48, 72, 168].map((hrs) => (
                          <button
                            key={hrs}
                            type="button"
                            onClick={() => setEditingPost({ ...editingPost, homepageDurationHours: hrs })}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                              (editingPost.homepageDurationHours || 24) === hrs
                                ? 'bg-[#D97706] text-white shadow-xs font-bold'
                                : 'bg-white text-[#92400E] border border-[#FDE68A] hover:bg-[#FEF3C7]'
                            }`}
                          >
                            {hrs === 168 ? '1 Week (168h)' : `${hrs} Hours (${hrs / 24} Days)`}
                          </button>
                        ))}
                        <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-[#FDE68A]">
                          <span className="text-[11px] text-[#92400E] font-medium">Custom Hours:</span>
                          <input
                            type="number"
                            min="1"
                            max="8760"
                            value={editingPost.homepageDurationHours || 24}
                            onChange={(e) => setEditingPost({ ...editingPost, homepageDurationHours: Math.max(1, parseInt(e.target.value) || 24) })}
                            className="w-16 px-1.5 py-0.5 border border-[#CBD5E1] rounded text-xs font-bold text-[#0F2744]"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold mb-1 text-[#0F2744]">Excerpt / Brief Summary *</label>
                      <textarea
                        rows={2}
                        required
                        value={editingPost.excerpt || ''}
                        onChange={(e) => setEditingPost({ ...editingPost, excerpt: e.target.value })}
                        placeholder="Concise overview of this safari article for cards and lists..."
                        className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1]"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold mb-1 text-[#0F2744]">Full Article Content *</label>
                      <textarea
                        rows={7}
                        required
                        value={editingPost.content || ''}
                        onChange={(e) => setEditingPost({ ...editingPost, content: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] font-mono text-xs leading-relaxed"
                        placeholder="Write detailed wilderness guidance, expedition tips, conservation notes..."
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold mb-1 text-[#0F2744]">Tags (comma-separated)</label>
                        <input
                          type="text"
                          value={(editingPost.tags || []).join(', ')}
                          onChange={(e) => setEditingPost({
                            ...editingPost,
                            tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean)
                          })}
                          placeholder="Gorillas, Bwindi, Safari Tips, Big Five"
                          className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1]"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold mb-1 text-[#0F2744]">Estimated Reading Time (Minutes)</label>
                        <input
                          type="number"
                          value={editingPost.readingTimeMinutes || 4}
                          onChange={(e) => setEditingPost({ ...editingPost, readingTimeMinutes: parseInt(e.target.value) || 4 })}
                          className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1]"
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={() => setEditingPost(null)}
                        className="px-4 py-2 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#475569] font-semibold transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewingPost(editingPost)}
                        className="px-4 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#E2E8F0] text-[#0F2744] font-semibold border border-[#CBD5E1] flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Eye className="w-4 h-4 text-[#D97706]" />
                        <span>Preview Article</span>
                      </button>
                      <button
                        type="submit"
                        disabled={savingPost}
                        className="px-5 py-2 rounded-xl bg-[#0F2744] hover:bg-[#1E3A5F] text-white font-semibold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                      >
                        <Save className="w-4 h-4 text-[#D97706]" />
                        <span>{savingPost ? 'Publishing to Cloud...' : 'Publish Live'}</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Article Preview Modal */}
            {previewingPost && (
              <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-[#E2E8F0] my-8 max-h-[90vh] overflow-y-auto space-y-6">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                    <div className="flex items-center gap-2">
                      <Eye className="w-5 h-5 text-[#D97706]" />
                      <h3 className="text-base font-bold text-[#0F2744]">Article Live Preview</h3>
                    </div>
                    <button
                      onClick={() => setPreviewingPost(null)}
                      className="w-8 h-8 rounded-full bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0] flex items-center justify-center font-bold cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  {/* 1. How it appears prominently on Homepage */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold text-[#D97706] uppercase tracking-wider block">
                      1. Prominent Homepage Spotlight Preview ({previewingPost.homepageDurationHours || 24} hours active):
                    </span>
                    <div className="bg-[#0F2744] text-white p-5 rounded-2xl border border-[#1E3A5F] grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="md:col-span-4 rounded-xl overflow-hidden h-36 bg-[#1E3A5F]">
                        {previewingPost.featuredImage ? (
                          <img src={previewingPost.featuredImage} alt="Featured" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-[#94A3B8]">No Image</div>
                        )}
                      </div>
                      <div className="md:col-span-8 space-y-2">
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#1E3A5F] text-[#D97706] text-[10px] font-bold uppercase">
                          <Sparkles className="w-3 h-3" />
                          <span>Latest Safari Story • {previewingPost.homepageDurationHours || 24}h Spotlight</span>
                        </div>
                        <h4 className="text-base font-bold text-white leading-snug">
                          {previewingPost.title || 'Untitled Article'}
                        </h4>
                        <p className="text-xs text-[#CBD5E1] line-clamp-2">
                          {previewingPost.excerpt || 'No excerpt provided.'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 2. How it appears on Blog Page */}
                  <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
                    <span className="text-[11px] font-bold text-[#0F2744] uppercase tracking-wider block">
                      2. Permanent Articles Page Full Reader Preview:
                    </span>
                    <div className="border border-[#E2E8F0] rounded-2xl p-6 bg-[#FAFAF9] space-y-4">
                      {previewingPost.featuredImage && (
                        <img src={previewingPost.featuredImage} alt="Article" className="w-full h-56 object-cover rounded-xl" />
                      )}
                      <div>
                        <div className="text-xs text-[#D97706] font-semibold">
                          {previewingPost.category || 'Safari Field Notes'} • {previewingPost.author || 'Lead Guide'}
                        </div>
                        <h1 className="text-xl font-bold text-[#0F2744] mt-1">
                          {previewingPost.title || 'Untitled Article'}
                        </h1>
                      </div>
                      <div className="text-xs sm:text-sm text-[#334155] whitespace-pre-line leading-relaxed">
                        {previewingPost.content || 'Article content...'}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
                    <button
                      onClick={() => setPreviewingPost(null)}
                      className="px-4 py-2 rounded-xl bg-[#F1F5F9] text-[#475569] text-xs font-semibold hover:bg-[#E2E8F0] cursor-pointer"
                    >
                      Close Preview
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Extend / Re-feature Modal */}
            {extendingPost && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E2E8F0] space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
                    <h3 className="text-sm font-bold text-[#0F2744]">Feature Article on Homepage</h3>
                    <button onClick={() => setExtendingPost(null)} className="text-xs font-bold text-[#64748B] cursor-pointer">✕</button>
                  </div>
                  <p className="text-xs text-[#475569]">
                    Choose how many hours <strong>"{extendingPost.title}"</strong> should be prominently featured on the homepage:
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {[24, 48, 72, 168].map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setExtendHours(h)}
                        className={`p-2.5 rounded-xl border text-center font-bold cursor-pointer ${
                          extendHours === h 
                            ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]' 
                            : 'border-[#E2E8F0] bg-white text-[#475569]'
                        }`}
                      >
                        {h === 168 ? '1 Week (168h)' : `${h} Hours (${h / 24} Days)`}
                      </button>
                    ))}
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      onClick={() => setExtendingPost(null)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#F1F5F9] text-xs font-semibold text-[#475569] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleExtendHomepageDuration(extendingPost, extendHours)}
                      className="px-4 py-1.5 rounded-lg bg-[#0F2744] text-white text-xs font-bold hover:bg-[#1E3A5F] cursor-pointer"
                    >
                      Feature for {extendHours} Hours
                    </button>
                  </div>
                </div>
              </div>
            )}

            {postsList.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl border border-[#E2E8F0] text-center text-xs text-[#64748B]">
                No articles created yet. Click "Write New Article" to publish your first post.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm divide-y divide-[#E2E8F0]">
                {postsList.map((post) => {
                  const isPub = post.status === 'published';
                  const pubTime = post.publishedAt ? new Date(post.publishedAt).getTime() : 0;
                  const durationHours = post.homepageDurationHours || 24;
                  const durationMs = durationHours * 60 * 60 * 1000;
                  const expiryTime = pubTime + durationMs;
                  const now = Date.now();
                  const isFeatured = isPub && pubTime > 0 && now >= pubTime && now < expiryTime;
                  const hoursLeft = isFeatured ? Math.max(1, Math.round((expiryTime - now) / (60 * 60 * 1000))) : 0;
                  const isExpired = isPub && pubTime > 0 && now >= expiryTime;

                  return (
                    <div key={post.id} className="p-4 sm:p-5 hover:bg-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition-colors">
                      <div className="space-y-1.5 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            isPub ? 'bg-[#D1FAE5] text-[#065F46]' : 'bg-[#E2E8F0] text-[#475569]'
                          }`}>
                            {isPub ? 'Published' : 'Draft'}
                          </span>

                          {isFeatured && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse" />
                              <span>Featured on Homepage ({hoursLeft}h left)</span>
                            </span>
                          )}

                          {isExpired && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-[#F1F5F9] text-[#64748B] border border-[#E2E8F0]">
                              Permanent on Articles Page (Homepage spotlight concluded)
                            </span>
                          )}

                          <span className="text-[10px] text-[#64748B] font-mono">
                            {post.category} • {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : 'Unscheduled'}
                          </span>
                        </div>

                        <h4 className="font-bold text-sm text-[#0F2744] leading-snug">
                          {post.title}
                        </h4>
                        
                        <p className="text-[#64748B] text-[11px] line-clamp-1">
                          {post.excerpt}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0">
                        {/* Extend / Re-feature on homepage button */}
                        {isPub && (
                          <button
                            onClick={() => { setExtendingPost(post); setExtendHours(24); }}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-[#D97706]/40 text-[#D97706] hover:bg-[#FEF3C7]/40 transition-colors flex items-center gap-1 cursor-pointer"
                            title="Adjust or renew homepage featured duration"
                          >
                            <Clock className="w-3 h-3" />
                            <span>{isFeatured ? 'Extend Duration' : 'Feature on Homepage'}</span>
                          </button>
                        )}

                        {/* Fast Publish / Unpublish Toggle */}
                        <button
                          onClick={async () => {
                            const newStatus = isPub ? 'draft' : 'published';
                            const now = new Date().toISOString();
                            await saveBlogPost({
                              ...post,
                              status: newStatus,
                              publishedAt: newStatus === 'published' ? (post.publishedAt || now) : post.publishedAt
                            });
                            showToast('info', 'Status Updated', `Article "${post.title}" is now ${newStatus}.`);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                            isPub 
                              ? 'border-[#FECACA] text-[#991B1B] hover:bg-[#FEF2F2]' 
                              : 'border-[#A7F3D0] text-[#065F46] hover:bg-[#ECFDF5]'
                          }`}
                        >
                          {isPub ? 'Unpublish' : 'Publish Live'}
                        </button>

                        <button
                          onClick={() => setEditingPost(post)}
                          className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#0F2744] hover:text-[#D97706] hover:border-[#D97706] transition-colors cursor-pointer"
                          title="Edit Article"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={async () => {
                            if (confirm(`Are you sure you want to delete article "${post.title}"?`)) {
                              await deleteBlogPost(post.id);
                              showToast('info', 'Deleted', `Article "${post.title}" removed.`);
                            }
                          }}
                          className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#94A3B8] hover:text-[#991B1B] hover:border-[#FECACA] transition-colors cursor-pointer"
                          title="Delete Article"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* SETTINGS & HERO CMS TAB */}
        {currentTab === 'content' && (
          <div className="space-y-8">
            <form onSubmit={handleSaveSettings} className="space-y-8">
              {/* Header with Save Button */}
              <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#0F2744]">Site Configuration & Hero CMS</h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Live updates for hero slider images, homepage slogans, and direct contact details across the website.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-6 py-2.5 rounded-xl bg-[#0F2744] hover:bg-[#1E3A5F] text-white text-xs font-bold flex items-center gap-2 shadow-md hover:shadow-lg transition-all disabled:opacity-50 cursor-pointer shrink-0"
                >
                  <Save className="w-4 h-4 text-[#D97706]" />
                  <span>{savingSettings ? 'Saving Settings...' : 'Save All Settings Live'}</span>
                </button>
              </div>

              {/* 1. Hero Section CMS */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E2E8F0] shadow-sm space-y-6">
                <div className="border-b border-[#E2E8F0] pb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#D97706]/10 text-[#D97706] flex items-center justify-center font-bold">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#0F2744]">Hero Section Text & Slogans</h3>
                      <p className="text-xs text-[#64748B]">Manage the primary headlines and booster statements displayed at the top of the homepage.</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                  <div className="md:col-span-2">
                    <label className="block font-semibold text-[#0F2744] mb-1">
                      Hero Main Title / Headline
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroTitle || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, heroTitle: e.target.value })}
                      placeholder="e.g. Extraordinary African Safaris"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] font-medium text-[#0F2744] focus:ring-1 focus:ring-[#0F2744] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#0F2744] mb-1">
                      Hero Subtitle / Top Hook
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroSubtitle || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, heroSubtitle: e.target.value })}
                      placeholder="e.g. Bespoke Wildlife & Primate Expeditions"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-[#0F2744] focus:ring-1 focus:ring-[#0F2744] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#0F2744] mb-1">
                      Hero Boost Slogan (Gold Banner)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.boostSlogan || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, boostSlogan: e.target.value })}
                      placeholder="e.g. Uncompromising luxury, ethical conservation, and unforgettable wilderness encounters."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-[#D97706] font-semibold focus:ring-1 focus:ring-[#0F2744] focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block font-semibold text-[#0F2744] mb-1">
                      Hero Body Text / Lead Paragraph
                    </label>
                    <textarea
                      rows={2}
                      value={settingsForm.heroBodyText || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, heroBodyText: e.target.value })}
                      placeholder="e.g. From the mist-shrouded peaks of Bwindi to the sweeping plains of the Serengeti..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-[#0F2744] focus:ring-1 focus:ring-[#0F2744] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Hero Images Slider Manager */}
                <div className="pt-6 border-t border-[#E2E8F0] space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-[#0F2744] flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-[#D97706]" />
                        <span>Homepage Hero Slider Images ({(settingsForm.heroImages || []).length})</span>
                      </h4>
                      <p className="text-[11px] text-[#64748B]">
                        These photographs rotate automatically and when visitors scroll. Add images from your device or via web URL.
                      </p>
                    </div>
                  </div>

                  {/* Active Hero Images List */}
                  <div className="space-y-2.5">
                    {(!settingsForm.heroImages || settingsForm.heroImages.length === 0) ? (
                      <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-center text-xs text-[#64748B]">
                        No custom hero images added yet. Default safari photography is currently displayed.
                      </div>
                    ) : (
                      settingsForm.heroImages.map((img, idx) => (
                        <div
                          key={idx}
                          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] transition-colors"
                        >
                          <div className="flex items-center gap-3 w-full sm:w-auto">
                            <span className="w-6 h-6 rounded-md bg-[#0F2744] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <img
                              src={img.url}
                              alt={img.caption || `Hero slide ${idx + 1}`}
                              className="w-16 h-12 rounded-lg object-cover border border-[#CBD5E1] shrink-0 bg-white"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-[#0F2744] truncate">
                                {img.caption || 'Slide without caption'}
                              </p>
                              <p className="text-[10px] text-[#64748B] truncate max-w-xs sm:max-w-md">
                                {img.url}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 self-end sm:self-center">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveHeroSlide(idx, 'up')}
                              className="p-1.5 rounded-lg border border-[#CBD5E1] text-[#64748B] hover:text-[#0F2744] disabled:opacity-30 transition-colors cursor-pointer"
                              title="Move Slide Up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === (settingsForm.heroImages?.length || 1) - 1}
                              onClick={() => handleMoveHeroSlide(idx, 'down')}
                              className="p-1.5 rounded-lg border border-[#CBD5E1] text-[#64748B] hover:text-[#0F2744] disabled:opacity-30 transition-colors cursor-pointer"
                              title="Move Slide Down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveHeroSlide(idx)}
                              className="p-1.5 rounded-lg border border-[#FECACA] text-[#991B1B] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                              title="Delete Slide"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Add New Slide Form */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#F1F5F9] border border-[#CBD5E1] space-y-3">
                    <h5 className="text-xs font-bold text-[#0F2744] uppercase tracking-wider flex items-center gap-1.5">
                      <Plus className="w-3.5 h-3.5 text-[#D97706]" />
                      <span>Add New Hero Slide</span>
                    </h5>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                      <div className="md:col-span-5">
                        <label className="block text-[11px] font-semibold text-[#0F2744] mb-1">
                          Slide Image URL or Upload
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={newHeroImageUrl}
                            onChange={(e) => setNewHeroImageUrl(e.target.value)}
                            placeholder="https://... or upload from device"
                            className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-xs focus:ring-1 focus:ring-[#0F2744] focus:outline-none"
                          />
                          <label className="px-3 py-2 rounded-lg bg-[#0F2744] hover:bg-[#1E3A5F] text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer shrink-0 transition-colors">
                            <Upload className="w-3 h-3 text-[#D97706]" />
                            <span className="hidden sm:inline">Upload</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleFileUpload(e, (dataUrl) => setNewHeroImageUrl(dataUrl))}
                            />
                          </label>
                        </div>
                      </div>

                      <div className="md:col-span-5">
                        <label className="block text-[11px] font-semibold text-[#0F2744] mb-1">
                          Slide Caption / Accessibility Description
                        </label>
                        <input
                          type="text"
                          value={newHeroImageCaption}
                          onChange={(e) => setNewHeroImageCaption(e.target.value)}
                          placeholder="e.g. Serengeti Great Migration Sunset"
                          className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-xs focus:ring-1 focus:ring-[#0F2744] focus:outline-none"
                        />
                      </div>

                      <div className="md:col-span-2 flex items-end">
                        <button
                          type="button"
                          onClick={handleAddHeroSlide}
                          className="w-full py-2 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold transition-colors shadow-xs cursor-pointer"
                        >
                          Add Slide
                        </button>
                      </div>
                    </div>

                    {newHeroImageUrl && (
                      <div className="flex items-center gap-3 pt-2">
                        <span className="text-[11px] text-[#64748B]">Preview:</span>
                        <img
                          src={newHeroImageUrl}
                          alt="Hero Slide Preview"
                          className="w-20 h-12 object-cover rounded-lg border border-[#CBD5E1] bg-white"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 2. Contact Information & Legal Corporate Profile */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E2E8F0] shadow-sm space-y-6">
                <div className="border-b border-[#E2E8F0] pb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#0F2744]/10 text-[#0F2744] flex items-center justify-center font-bold">
                      <Shield className="w-4 h-4 text-[#D97706]" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#0F2744]">Corporate Identity & Contact Directory</h3>
                      <p className="text-xs text-[#64748B]">These details power the header bar, footer, and contact inquiries across the website.</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                  <div>
                    <label className="block font-semibold text-[#0F2744] mb-1">Corporate Legal Entity Name</label>
                    <input
                      type="text"
                      value={settingsForm.legalCorporateName || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, legalCorporateName: e.target.value })}
                      placeholder="e.g. MOS MOS Safaris Ltd"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#0F2744] mb-1">Brand Name / Display Name</label>
                    <input
                      type="text"
                      value={settingsForm.brandName || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })}
                      placeholder="e.g. MOS MOS Safaris"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#0F2744] mb-1">Lead Expedition Director</label>
                    <input
                      type="text"
                      value={settingsForm.consultantName || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, consultantName: e.target.value })}
                      placeholder="e.g. Lead Expedition Director"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#0F2744] mb-1">Director Title / Designation</label>
                    <input
                      type="text"
                      value={settingsForm.consultantTitle || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, consultantTitle: e.target.value })}
                      placeholder="e.g. Senior Safari Architect & Primate Specialist"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1]"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block font-semibold text-[#0F2744] mb-1">Licensing & Regulatory Standing</label>
                    <input
                      type="text"
                      value={settingsForm.ciccLicenseStatus || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, ciccLicenseStatus: e.target.value })}
                      placeholder="e.g. Licensed Tour Operator · Uganda Wildlife Authority (UWA) & KWS Accredited"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#0F2744] mb-1">Primary Phone (Uganda)</label>
                    <input
                      type="text"
                      value={settingsForm.primaryPhoneUganda || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, primaryPhoneUganda: e.target.value })}
                      placeholder="+256 782 844 193"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#0F2744] mb-1">Secondary Phone (Kenya / East Africa)</label>
                    <input
                      type="text"
                      value={settingsForm.secondaryPhoneUganda || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, secondaryPhoneUganda: e.target.value })}
                      placeholder="+254 798 277 447"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#0F2744] mb-1">Global / Canada Line</label>
                    <input
                      type="text"
                      value={settingsForm.canadaPhone || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, canadaPhone: e.target.value })}
                      placeholder="+1 (604) 723-2450"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#0F2744] mb-1">WhatsApp Business Direct Line</label>
                    <input
                      type="text"
                      value={settingsForm.whatsappNumber || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                      placeholder="+256 782 844 193"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#0F2744] mb-1">Primary Public Inquiries Email</label>
                    <input
                      type="email"
                      value={settingsForm.primaryEmail || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, primaryEmail: e.target.value })}
                      placeholder="inquiries@mosmossafaris.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#0F2744] mb-1">Backend Dispatch Email</label>
                    <input
                      type="email"
                      value={settingsForm.notificationEmail || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, notificationEmail: e.target.value })}
                      placeholder="inquiries@mosmossafaris.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1]"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block font-semibold text-[#0F2744] mb-1">East Africa Physical Office Address</label>
                    <input
                      type="text"
                      value={settingsForm.physicalAddress || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, physicalAddress: e.target.value })}
                      placeholder="Kampala & Entebbe, Uganda · Nairobi, Kenya"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1]"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block font-semibold text-[#0F2744] mb-1">Office Operational Hours</label>
                    <input
                      type="text"
                      value={settingsForm.workingHours || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, workingHours: e.target.value })}
                      placeholder="Monday - Saturday: 7:00 AM - 9:00 PM (EAT)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1]"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] flex justify-end">
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="px-8 py-3 rounded-xl bg-[#0F2744] hover:bg-[#1E3A5F] text-white text-xs font-bold flex items-center gap-2 shadow-md hover:shadow-lg transition-all disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="w-4 h-4 text-[#D97706]" />
                    <span>{savingSettings ? 'Saving All Settings...' : 'Save All Settings Live'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* TOUR LOGISTICS CMS (Mos Mos Safaris Specialized Tour Managers) */}
        {currentTab === 'tour_cms' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-[#0F2744]">Safari Expeditions, Fleet & Logistics Hub</h2>
                  <p className="text-xs text-[#64748B] mt-0.5">Manage detailed tour itineraries, destination guides, high-res safari galleries, 4x4 fleet, and traveler reviews.</p>
                </div>
              </div>

              {/* Sub-tabs */}
              <div className="flex flex-wrap items-center gap-2 pt-4 mt-4 border-t border-[#E2E8F0] text-xs font-semibold">
                <button
                  onClick={() => setTourCmsSubTab('packages')}
                  className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
                    tourCmsSubTab === 'packages'
                      ? 'bg-[#0F2744] text-white shadow-xs'
                      : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Packages & Itineraries</span>
                </button>

                <button
                  onClick={() => setTourCmsSubTab('destinations')}
                  className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
                    tourCmsSubTab === 'destinations'
                      ? 'bg-[#0F2744] text-white shadow-xs'
                      : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Destinations & Parks</span>
                </button>

                <button
                  onClick={() => setTourCmsSubTab('gallery')}
                  className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
                    tourCmsSubTab === 'gallery'
                      ? 'bg-[#0F2744] text-white shadow-xs'
                      : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Media & Gallery</span>
                </button>

                <button
                  onClick={() => setTourCmsSubTab('transport')}
                  className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
                    tourCmsSubTab === 'transport'
                      ? 'bg-[#0F2744] text-white shadow-xs'
                      : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                  }`}
                >
                  <Bus className="w-3.5 h-3.5" />
                  <span>4x4 Fleet & Transport</span>
                </button>

                <button
                  onClick={() => setTourCmsSubTab('reviews')}
                  className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
                    tourCmsSubTab === 'reviews'
                      ? 'bg-[#0F2744] text-white shadow-xs'
                      : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                  }`}
                >
                  <Star className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>Review Moderation</span>
                </button>

                <button
                  onClick={() => setTourCmsSubTab('chat')}
                  className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
                    tourCmsSubTab === 'chat'
                      ? 'bg-[#0F2744] text-white shadow-xs'
                      : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5 text-[#34D399]" />
                  <span>Support Live Chat</span>
                </button>

                <button
                  onClick={() => setTourCmsSubTab('marketing')}
                  className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
                    tourCmsSubTab === 'marketing'
                      ? 'bg-[#0F2744] text-white shadow-xs'
                      : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>Newsletter & Campaigns</span>
                </button>
              </div>
            </div>

            {/* Sub-tab view render */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm">
              {tourCmsSubTab === 'packages' && <CmsPackageManager />}
              {tourCmsSubTab === 'destinations' && <CmsDestinationManager />}
              {tourCmsSubTab === 'gallery' && <CmsGalleryManager />}
              {tourCmsSubTab === 'transport' && <CmsTransportManager />}
              {tourCmsSubTab === 'reviews' && <AdminReviewModerator />}
              {tourCmsSubTab === 'chat' && <AdminSupportChatManager />}
              {tourCmsSubTab === 'marketing' && <AdminMarketingManager />}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
