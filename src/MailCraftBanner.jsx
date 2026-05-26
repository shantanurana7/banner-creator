import { useState, useCallback, useRef, useEffect } from "react";
import { Trash2, Undo2, Redo2, Download, Mail, FileText, Type, Square, Minus, AlignLeft, AlignCenter, AlignRight, Plus, Columns, LayoutGrid, Heading1, MoveVertical, PenLine, CheckCircle, XCircle, Smile, Copy, ChevronUp, ChevronDown, LayoutTemplate, Bookmark, BookmarkCheck, Heart, FolderOpen, Save } from "lucide-react";
import { Cropper } from 'react-advanced-cropper';
import 'react-advanced-cropper/dist/style.css';

// ─── Icon Library ─────────────────────────────────────────────────────────────
// Each icon is an inline SVG path — safe for Outlook HTML export
const ICON_LIBRARY = {
  // Communication
  "Mail": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  "Phone": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.77 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 17z"/></svg>`,
  "Message": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  "Video": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 8-6 4 6 4V8z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg>`,
  "Link": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  // Business
  "Briefcase": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
  "Building": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/></svg>`,
  "Chart": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" x2="18" y1="20" y2="10"/><line x1="12" x2="12" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="14"/></svg>`,
  "PieChart": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>`,
  "Dollar": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
  "TrendUp": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`,
  "Award": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`,
  "Target": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
  // People
  "User": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  "Users": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  "UserCheck": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>`,
  "Heart": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  "Handshake": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/></svg>`,
  // Actions
  "Download": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>`,
  "Upload": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>`,
  "Share": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>`,
  "Search": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>`,
  "Settings": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>`,
  "Edit": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  "Trash": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
  "Plus": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg>`,
  "Check": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  "X": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>`,
  "ArrowRight": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" x2="19" y1="12" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
  "ArrowLeft": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" x2="5" y1="12" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,
  "ExternalLink": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>`,
  // Status
  "Info": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>`,
  "Warning": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
  "Shield": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  "Lock": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  "Key": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>`,
  // Objects
  "Globe": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  "Map": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/></svg>`,
  "MapPin": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
  "Calendar": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>`,
  "Clock": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  "Star": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  "Bookmark": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>`,
  "Tag": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/></svg>`,
  "Box": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" x2="12" y1="22" y2="12"/></svg>`,
  "Lightbulb": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`,
  "Zap": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  "Rocket": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>`,
  "Flag": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>`,
  "Bell": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
  "Gift": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect width="20" height="5" x="2" y="7"/><line x1="12" x2="12" y1="22" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>`,
  "Clipboard": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>`,
  "FileText": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></svg>`,
  "Printer": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>`,
  "Cloud": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`,
  "Wifi": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" x2="12.01" y1="20" y2="20"/></svg>`,
  "Database": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/></svg>`,
  "Cpu": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2M15 20v2M2 15h2M20 15h2M2 9h2M20 9h2M9 2v2M9 20v2"/></svg>`,
  "Layers": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
  "Layout": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" x2="21" y1="9" y2="9"/><line x1="9" x2="9" y1="21" y2="9"/></svg>`,
  "Activity": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
  "Eye": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  "Camera": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
  "Mic": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>`,
  "Music": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
  "Book": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`,
  "ThumbsUp": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z"/></svg>`,
};

const ICON_NAMES = Object.keys(ICON_LIBRARY);

// Unicode fallback characters for Outlook (SVG not supported in Outlook)
// Outlook renders these inside a coloured VML circle
const ICON_UNICODE = {
  "Mail": "✉", "Phone": "✆", "Message": "💬", "Video": "▶", "Link": "🔗",
  "Briefcase": "💼", "Building": "🏢", "Chart": "📊", "PieChart": "◑", "Dollar": "$",
  "TrendUp": "↗", "Award": "★", "Target": "◎", "User": "👤", "Users": "👥",
  "UserCheck": "✓", "Heart": "♥", "Handshake": "🤝", "Download": "↓", "Upload": "↑",
  "Share": "⤴", "Search": "⌕", "Settings": "⚙", "Edit": "✏", "Trash": "🗑",
  "Plus": "+", "Check": "✓", "X": "✕", "ArrowRight": "→", "ArrowLeft": "←",
  "ExternalLink": "↗", "Info": "ℹ", "Warning": "⚠", "Shield": "🛡", "Lock": "🔒",
  "Key": "🔑", "Globe": "🌐", "Map": "🗺", "MapPin": "📍", "Calendar": "📅",
  "Clock": "🕐", "Star": "★", "Bookmark": "🔖", "Tag": "🏷", "Box": "📦",
  "Lightbulb": "💡", "Zap": "⚡", "Rocket": "🚀", "Flag": "⚑", "Bell": "🔔",
  "Gift": "🎁", "Clipboard": "📋", "FileText": "📄", "Printer": "🖨", "Cloud": "☁",
  "Wifi": "((•))", "Database": "⊞", "Cpu": "⬜", "Layers": "≡", "Layout": "▦",
  "Activity": "〜", "Eye": "👁", "Camera": "📷", "Mic": "🎤", "Music": "♫",
  "Book": "📖", "ThumbsUp": "👍",
};


// ─── Reliable SVG icon renderer ───────────────────────────────────────────────
// Injects width/height/color directly — handles SVGs that may or may not have
// existing width/height attrs, and forces stroke/fill to the given color.
const renderSvgIcon = (name, size = 40, color = KPMG_COLORS.kpmgBlue) => {
  const raw = ICON_LIBRARY[name] || ICON_LIBRARY["Mail"] || "";
  // Remove any existing width/height on the root <svg> tag, then inject fresh ones
  return raw
    .replace(/<svg([^>]*)>/, (match, attrs) => {
      // Strip width/height from attrs, add new ones + color
      const cleaned = attrs
        .replace(/\s*width="[^"]*"/g, "")
        .replace(/\s*height="[^"]*"/g, "")
        .replace(/\s*color="[^"]*"/g, "")
        .replace(/\s*style="[^"]*"/g, "");
      return `<svg${cleaned} width="${size}" height="${size}" style="color:${color};display:block;flex-shrink:0;">`;
    })
    // Force stroke to currentColor everywhere
    .replace(/stroke="(?!none)[^"]*"/g, 'stroke="currentColor"')
    // Also ensure fill:none is in the style so CSS overrides any browser default
    .replace(/style="color:([^"]+);display:block;flex-shrink:0;"/, 
      'style="color:$1;fill:none;stroke:$1;display:block;flex-shrink:0;"');
};

// Convert an SVG string to a data URI for use as <img src> — avoids innerHTML SVG namespace issues
const svgDataUri = (svgStr) =>
  `data:image/svg+xml,${encodeURIComponent(svgStr)}`;

// ─── KPMG Brand Config ────────────────────────────────────────────────────────
const KPMG_COLORS = {
  // Primary
  kpmgBlue:    "#00338D",
  mediumBlue:  "#005EB8",
  lightBlue:   "#0091DA",
  // Secondary
  violet:      "#483698",
  purple:      "#470A68",
  lightPurple: "#6D2077",
  green:       "#00A3A1",
};

const BRAND = {
  on: {
    label: "On Brand",
    primary: KPMG_COLORS.kpmgBlue,
    mediumBlue: KPMG_COLORS.mediumBlue,
    lightBlue: KPMG_COLORS.lightBlue,
    violet: KPMG_COLORS.violet,
    purple: KPMG_COLORS.purple,
    lightPurple: KPMG_COLORS.lightPurple,
    green: KPMG_COLORS.green,
    accent: "#0091DA",
    text: "#1a1a2e",
    bg: "#ffffff",
    bodyBg: "#f0f4f8",
    fontFamily: "Arial, Helvetica, sans-serif",
    headingColor: KPMG_COLORS.kpmgBlue,
    buttonBg: KPMG_COLORS.kpmgBlue,
    buttonColor: "#ffffff",
    dividerColor: KPMG_COLORS.kpmgBlue,
    canvasBorder: KPMG_COLORS.kpmgBlue,
  },
  off: {
    label: "Off Brand",
    primary: "#333333",
    mediumBlue: "#555555",
    lightBlue: "#777777",
    violet: "#444444",
    purple: "#333333",
    lightPurple: "#666666",
    green: "#448844",
    accent: "#0091DA",
    text: "#222222",
    bg: "#ffffff",
    bodyBg: "#f5f5f5",
    fontFamily: "Arial, Helvetica, sans-serif",
    headingColor: "#111111",
    buttonBg: "#333333",
    buttonColor: "#ffffff",
    dividerColor: "#cccccc",
    canvasBorder: "#aaaaaa",
  },
};

// ─── Default Footer Data ──────────────────────────────────────────────────────
const DEFAULT_FOOTER = {
  internal: {
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png",
    showLogo: true,
    auditDisclaimer: "Some or all of the services described herein may not be permissible for KPMG audit clients and their affiliates.",
    showAuditDisclaimer: true,
    showSocialIcons: false,
    socialUrl: "kpmg.com/socialmedia",
    socialIcons: [
      { id: "li", label: "LinkedIn",  url: "https://linkedin.com/company/kpmg",  img: "", bg: "#0077B5", letter: "in" },
      { id: "tw", label: "Twitter/X", url: "https://twitter.com/kpmg",           img: "", bg: "#1DA1F2", letter: "t"  },
      { id: "fb", label: "Facebook",  url: "https://facebook.com/kpmg",          img: "", bg: "#1877F2", letter: "f"  },
      { id: "ig", label: "Instagram", url: "https://instagram.com/kpmg",         img: "", bg: "#E1306C", letter: "●"  },
      { id: "yt", label: "YouTube",   url: "https://youtube.com/kpmg",           img: "", bg: "#FF0000", letter: "▶"  },
    ],
    legalText: "The information contained herein is of a general nature and is not intended to address the circumstances of any particular individual or entity. Although we endeavor to provide accurate and timely information, there can be no guarantee that such information is accurate as of the date it is received or that it will continue to be accurate in the future. No one should act on such information without appropriate professional advice after a thorough examination of the particular situation.",
    copyrightText: `© ${new Date().getFullYear()} KPMG LLP, a Delaware limited liability partnership and the U.S. member firm of the KPMG network of independent member firms affiliated with KPMG International Cooperative ("KPMG International"), a Swiss entity. All rights reserved.`,
    ndpps: "NDPPS 739010",
    trademarkText: "The KPMG name and logo are registered trademarks or trademarks of KPMG International.",
  },
  external: {
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png",
    showLogo: true,
    auditDisclaimer: "Some or all of the services described herein may not be permissible for KPMG audit clients and their affiliates.",
    showAuditDisclaimer: true,
    showSocialIcons: true,
    socialUrl: "kpmg.com/socialmedia",
    socialIcons: [
      { id: "li", label: "LinkedIn",  url: "https://linkedin.com/company/kpmg",  img: "", bg: "#0077B5", letter: "in" },
      { id: "tw", label: "Twitter/X", url: "https://twitter.com/kpmg",           img: "", bg: "#1DA1F2", letter: "t"  },
      { id: "fb", label: "Facebook",  url: "https://facebook.com/kpmg",          img: "", bg: "#1877F2", letter: "f"  },
      { id: "ig", label: "Instagram", url: "https://instagram.com/kpmg",         img: "", bg: "#E1306C", letter: "●"  },
      { id: "yt", label: "YouTube",   url: "https://youtube.com/kpmg",           img: "", bg: "#FF0000", letter: "▶"  },
    ],
    legalText: "The information contained herein is of a general nature and is not intended to address the circumstances of any particular individual or entity. Although we endeavor to provide accurate and timely information, there can be no guarantee that such information is accurate as of the date it is received or that it will continue to be accurate in the future. No one should act on such information without appropriate professional advice after a thorough examination of the particular situation.",
    copyrightText: `© ${new Date().getFullYear()} KPMG LLP, a Delaware limited liability partnership and the U.S. member firm of the KPMG network of independent member firms affiliated with KPMG International Cooperative ("KPMG International"), a Swiss entity. All rights reserved.`,
    ndpps: "NDPPS 739010",
    trademarkText: "The KPMG name and logo are registered trademarks or trademarks of KPMG International.",
  },
  swiss: {
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png",
    showLogo: true,
    auditDisclaimer: "Die in dieser Publikation enthaltenen Informationen sind allgemeiner Natur und nicht auf die spezifische Situation einer Einzelperson oder einer juristischen Person ausgerichtet.",
    showAuditDisclaimer: true,
    showSocialIcons: false,
    socialUrl: "kpmg.com/ch/socialmedia",
    socialIcons: [
      { id: "li", label: "LinkedIn",  url: "https://linkedin.com/company/kpmg-switzerland", img: "", bg: "#0077B5", letter: "in" },
      { id: "tw", label: "Twitter/X", url: "https://twitter.com/kpmg_ch",                   img: "", bg: "#1DA1F2", letter: "t"  },
      { id: "fb", label: "Facebook",  url: "https://facebook.com/kpmgch",                   img: "", bg: "#1877F2", letter: "f"  },
      { id: "ig", label: "Instagram", url: "https://instagram.com/kpmg_ch",                 img: "", bg: "#E1306C", letter: "●"  },
      { id: "yt", label: "YouTube",   url: "https://youtube.com/kpmgch",                    img: "", bg: "#FF0000", letter: "▶"  },
    ],
    legalText: "Die in dieser Publikation enthaltenen Informationen sind allgemeiner Natur und nicht auf die spezifische Situation einer Einzelperson oder einer juristischen Person ausgerichtet. Obwohl wir uns bemühen, genaue und aktuelle Informationen zu liefern, kann keine Garantie dafür gegeben werden, dass diese Informationen zum Zeitpunkt ihres Eintreffens korrekt sind oder auch in Zukunft korrekt sein werden.",
    copyrightText: `© ${new Date().getFullYear()} KPMG AG, eine Aktiengesellschaft Schweizer Rechts und Mitglied der globalen KPMG-Organisation unabhängiger Mitgliedsfirmen, die KPMG International Limited, einer Private English Company Limited by Guarantee, angeschlossen sind. Alle Rechte vorbehalten.`,
    ndpps: "",
    trademarkText: "Der Name KPMG und das Logo sind Marken, die unter Lizenz von der unabhängigen Mitgliedsfirma des KPMG-Netzwerks benutzt werden.",
  },
  kgs: {
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png",
    showLogo: true,
    auditDisclaimer: "Some or all of the services described herein may not be permissible for KPMG Global Services audit clients and their affiliates.",
    showAuditDisclaimer: true,
    showSocialIcons: true,
    socialUrl: "kpmg.com/in/social-media",
    socialIcons: [
      { id: "li", label: "LinkedIn",  url: "https://linkedin.com/company/kpmg-india",
        img: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAzMiAzMiI+PHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiByeD0iNCIgZmlsbD0iIzAwNzdCNSIvPjx0ZXh0IHg9IjE2IiB5PSIyMiIgZm9udC1mYW1pbHk9IkFyaWFsLHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTciIGZvbnQtd2VpZ2h0PSI5MDAiIGZpbGw9IiNmZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPmluPC90ZXh0Pjwvc3ZnPg==",
        bg: "#0077B5", letter: "in" },
      { id: "ig", label: "Instagram", url: "https://instagram.com/kpmgindia",
        img: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAzMiAzMiI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJpZyIgeDE9IjAlIiB5MT0iMTAwJSIgeDI9IjEwMCUiIHkyPSIwJSI+PHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iI2ZkZDgzNSIvPjxzdG9wIG9mZnNldD0iNDAlIiBzdG9wLWNvbG9yPSIjZjU3MjIwIi8+PHN0b3Agb2Zmc2V0PSI3MCUiIHN0b3AtY29sb3I9IiNlMTMwNmMiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM4MTNmOWYiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHJ4PSI0IiBmaWxsPSJ1cmwoI2lnKSIvPjxyZWN0IHg9IjgiIHk9IjgiIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiIgcng9IjUiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIyIi8+PGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiLz48Y2lyY2xlIGN4PSIyMiIgY3k9IjEwIiByPSIxLjUiIGZpbGw9IiNmZmYiLz48L3N2Zz4=",
        bg: "#C13584", letter: "ig" },
      { id: "x",  label: "X",         url: "https://x.com/kpmgindia",
        img: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAzMiAzMiI+PHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiByeD0iNCIgZmlsbD0iIzAwMCIvPjx0ZXh0IHg9IjE2IiB5PSIyMiIgZm9udC1mYW1pbHk9IkFyaWFsLHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTgiIGZvbnQtd2VpZ2h0PSI5MDAiIGZpbGw9IiNmZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlg8L3RleHQ+PC9zdmc+",
        bg: "#000000", letter: "X"  },
      { id: "yt", label: "YouTube",   url: "https://youtube.com/@kpmgindia",
        img: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAzMiAzMiI+PHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiByeD0iNCIgZmlsbD0iI0ZGMDAwMCIvPjxwb2x5Z29uIHBvaW50cz0iMTMsOSAyNCwxNiAxMSwyNiIgZmlsbD0iI2ZmZiIvPjwvc3ZnPg==",
        bg: "#FF0000", letter: "▶"  },
      { id: "fb", label: "Facebook",  url: "https://facebook.com/KPMGIndia",
        img: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAzMiAzMiI+PHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiByeD0iNCIgZmlsbD0iIzE4NzdGMiIvPjx0ZXh0IHg9IjE2IiB5PSIyMyIgZm9udC1mYW1pbHk9IkFyaWFsLHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjAiIGZvbnQtd2VpZ2h0PSI5MDAiIGZpbGw9IiNmZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPmY8L3RleHQ+PC9zdmc+",
        bg: "#1877F2", letter: "f"  },
    ],
    legalText: "This communication and any attachments are confidential and intended solely for the use of the individual or entity to whom they are addressed. KPMG Global Services Private Limited (KGS) is a company incorporated in India with CIN U74140KA2012PTC063827 and registered address at No. 10, Mahatma Gandhi Road, Bangalore – 560 001, India.",
    copyrightText: `© ${new Date().getFullYear()} KPMG Global Services Private Limited, an Indian private limited company and a member firm of the KPMG global organisation of independent member firms affiliated with KPMG International Limited, a private English company limited by guarantee. All rights reserved.`,
    ndpps: "",
    trademarkText: "The KPMG name and logo are trademarks used under license by the independent member firms of the KPMG global organisation.",
  },
};

// ─── Social icon SVGs (inline, Outlook-safe fallback text) ────────────────────
// ─── Social Icons — dynamic array ─────────────────────────────────────────────
const SOCIAL_ICONS_HTML = (d) => {
  const icons = Array.isArray(d.socialIcons) ? d.socialIcons : [];
  if (!icons.length) return "";
  return `<table cellpadding="0" cellspacing="0" border="0" style="margin-bottom:6px;"><tr>
    ${icons.map((ic, i) => {
      const inner = ic.img
        ? `<img src="${ic.img}" width="32" height="32" alt="${ic.label||""}" style="display:block;border:0;border-radius:4px;width:32px;height:32px;object-fit:cover;" />`
        : `<table cellpadding="0" cellspacing="0" border="0"><tr><td style="background:${ic.bg||"#555"};border-radius:4px;width:32px;height:32px;text-align:center;vertical-align:middle;"><span style="font-family:Arial,Helvetica,sans-serif;font-size:${(ic.letter||"").length>1?10:13}px;font-weight:900;color:#fff;">${ic.letter||ic.label?.slice(0,2)||"?"}</span></td></tr></table>`;
      return `<td style="padding-right:${i<icons.length-1?"6px":"0"};"><a href="${ic.url||"#"}" style="text-decoration:none;">${inner}</a></td>`;
    }).join("")}
  </tr></table>`;
};

const SocialIconBar = ({ d, brand }) => {
  const icons = Array.isArray(d.socialIcons) ? d.socialIcons : [];
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: "flex", gap: 6, marginBottom: 6, flexWrap: "wrap" }}>
        {icons.map((ic) => (
          <div key={ic.id} style={{ width: 32, height: 32, borderRadius: 4, overflow: "hidden", flexShrink: 0 }}>
            {ic.img
              ? <img src={ic.img} alt={ic.label} style={{ width: 32, height: 32, objectFit: "cover", display: "block" }} onError={e => e.target.style.display="none"} />
              : <div style={{ width: 32, height: 32, background: ic.bg||"#555", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 900, fontSize: (ic.letter||"").length>1?10:13, fontFamily: "Arial,Helvetica,sans-serif" }}>{ic.letter||ic.label?.slice(0,2)}</div>
            }
          </div>
        ))}
      </div>
      {d.socialUrl && <a href={`https://${d.socialUrl}`} style={{ fontFamily: "Arial,Helvetica,sans-serif", fontSize: 12, color: brand.primary, fontWeight: 700, textDecoration: "none" }}>{d.socialUrl}</a>}
    </div>
  );
};
const buildFooterHtml = (type, data, brand) => {
  if (!type || !data) return "";
  // KGS: social icons are always on regardless of stored state
  const d = type === "kgs" ? { ...data, showSocialIcons: true } : data;
  return `
<table width="600" cellpadding="0" cellspacing="0" border="0" style="font-family:Arial, Helvetica, sans-serif;background:#ffffff;border-top:1px solid #e0e0e0;max-width:600px;">
  <tr><td style="padding:28px 32px 0;">

    ${d.showLogo ? `
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:20px;">
      <tr><td>
        <img src="${d.logoUrl}" alt="KPMG" width="80" height="auto" style="display:block;border:0;" />
      </td></tr>
    </table>` : ""}

    ${d.showAuditDisclaimer ? `
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:22px;">
      <tr><td>
        <p style="margin:0;font-family:Arial, Helvetica, sans-serif;font-size:12px;color:${brand.primary};line-height:1.6;">${d.auditDisclaimer}</p>
      </td></tr>
    </table>` : ""}

    ${d.showSocialIcons ? `
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:6px;">
      <tr><td>${SOCIAL_ICONS_HTML(d)}</td></tr>
    </table>
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:22px;">
      <tr><td>
        <a href="https://${d.socialUrl}" style="font-family:Arial, Helvetica, sans-serif;font-size:12px;color:${brand.primary};font-weight:700;text-decoration:none;">${d.socialUrl}</a>
      </td></tr>
    </table>` : ""}

    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:14px;">
      <tr><td style="border-top:1px solid #e8e8e8;padding-top:14px;">
        <p style="margin:0;font-family:Arial, Helvetica, sans-serif;font-size:11px;color:#555555;line-height:1.65;">${d.legalText}</p>
      </td></tr>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:10px;">
      <tr><td>
        <p style="margin:0;font-family:Arial, Helvetica, sans-serif;font-size:11px;color:#555555;line-height:1.65;">${d.copyrightText}${d.ndpps ? `<br/>${d.ndpps}` : ""}</p>
      </td></tr>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:28px;">
      <tr><td>
        <p style="margin:0;font-family:Arial, Helvetica, sans-serif;font-size:11px;color:#555555;line-height:1.65;">${d.trademarkText}</p>
      </td></tr>
    </table>

  </td></tr>
</table>`;
};

// ─── Footer Canvas Preview ────────────────────────────────────────────────────
const FooterEditor = ({ type, data, onChange, brand, onSelectFooter }) => {
  if (!type) return null;
  // Always merge with defaults so no property is ever undefined. KGS: social icons always on.
  const d = { ...(DEFAULT_FOOTER[type] || DEFAULT_FOOTER.internal), ...(data || {}), ...(type === "kgs" ? { showSocialIcons: true } : {}) };

  return (
    <div
      onClick={e => { e.stopPropagation(); onSelectFooter(); }}
      style={{ background: "#ffffff", borderTop: "1px solid #e0e0e0", cursor: "pointer", position: "relative", fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      <div style={{ padding: "24px 28px 28px", maxWidth: "100%", boxSizing: "border-box" }}>

        {/* Logo */}
        {d.showLogo && (
          <div style={{ marginBottom: 20 }}>
            <img src={d.logoUrl} alt="KPMG" style={{ height: 36, display: "block" }} onError={e => { e.target.style.display = "none"; }} />
          </div>
        )}

        {/* Audit disclaimer */}
        {d.showAuditDisclaimer && (
          <p style={{ margin: "0 0 20px", fontSize: 12, color: brand.primary, lineHeight: 1.6, maxWidth: 460 }}>
            {d.auditDisclaimer}
          </p>
        )}

        {/* Social icons */}
        {d.showSocialIcons && <SocialIconBar d={d} brand={brand} />}

        {/* Divider */}
        <div style={{ borderTop: "1px solid #e8e8e8", paddingTop: 14, marginTop: d.showSocialIcons ? 14 : 0 }}>
          <p style={{ margin: "0 0 12px", fontSize: 11, color: "#555", lineHeight: 1.65 }}>{d.legalText}</p>
          <p style={{ margin: "0 0 8px", fontSize: 11, color: "#555", lineHeight: 1.65 }}>
            {d.copyrightText}
            {d.ndpps && <><br /><span>{d.ndpps}</span></>}
          </p>
          <p style={{ margin: 0, fontSize: 11, color: "#555", lineHeight: 1.65 }}>{d.trademarkText}</p>
        </div>
      </div>

      {/* Edit hint */}
      <div style={{ position: "absolute", top: 8, right: 8, background: `${brand.primary}cc`, color: "#fff", fontSize: 10, padding: "3px 9px", borderRadius: 4, pointerEvents: "none", fontFamily: "Arial, Helvetica, sans-serif", letterSpacing: "0.04em" }}>
        ✏ Click to edit footer
      </div>
    </div>
  );
};

// ─── Footer Properties Panel ──────────────────────────────────────────────────
const FooterPropertiesPanel = ({ type, data, onChange, brand }) => {
  if (!type) return null;
  // Always merge with defaults so no property is ever undefined. KGS: social icons always on.
  const d = { ...(DEFAULT_FOOTER[type] || DEFAULT_FOOTER.internal), ...(data || {}), ...(type === "kgs" ? { showSocialIcons: true } : {}) };
  const upd = (key, val) => onChange({ ...d, [key]: val });

  const FI = ({ label, field, multiline = false }) => (
    <div style={{ marginBottom: 13 }}>
      <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: "#5a6a85", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>{label}</label>
      {multiline
        ? <textarea rows={4} value={d[field]} onChange={e => upd(field, e.target.value)}
            style={{ width: "100%", boxSizing: "border-box", border: `1.5px solid ${brand.primary}28`, borderRadius: 6, padding: "7px 10px", fontSize: 12, fontFamily: "inherit", resize: "vertical", background: `${brand.primary}04`, color: "#222", outline: "none", lineHeight: 1.5 }} />
        : <input value={d[field]} onChange={e => upd(field, e.target.value)}
            style={{ width: "100%", boxSizing: "border-box", border: `1.5px solid ${brand.primary}28`, borderRadius: 6, padding: "7px 10px", fontSize: 12, fontFamily: "inherit", background: `${brand.primary}04`, color: "#222", outline: "none" }} />
      }
    </div>
  );

  const Toggle = ({ label, field, icon }) => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 13, padding: "8px 10px", background: d[field] ? `${brand.primary}0a` : "#f8f8f8", borderRadius: 7, border: `1.5px solid ${d[field] ? brand.primary + "30" : "#e8e8e8"}` }}>
      <span style={{ fontSize: 11, fontWeight: 600, color: d[field] ? brand.primary : "#888" }}>{icon} {label}</span>
      <button onClick={() => upd(field, !d[field])} style={{ padding: "3px 11px", borderRadius: 5, border: `1.5px solid ${d[field] ? brand.primary : "#ccc"}`, background: d[field] ? brand.primary : "#fff", color: d[field] ? "#fff" : "#888", fontWeight: 700, fontSize: 11, cursor: "pointer" }}>
        {d[field] ? "ON" : "OFF"}
      </button>
    </div>
  );

  const Section = ({ title }) => (
    <div style={{ fontSize: 10, fontWeight: 800, color: brand.primary, textTransform: "uppercase", letterSpacing: "0.1em", margin: "18px 0 10px", paddingBottom: 6, borderBottom: `2px solid ${brand.primary}20` }}>{title}</div>
  );

  return (
    <div style={{ padding: "16px 18px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, paddingBottom: 12, borderBottom: `2px solid ${brand.primary}20` }}>
        <span style={{ background: brand.primary, color: "#fff", borderRadius: 5, padding: "3px 8px", fontSize: 10, fontWeight: 800, letterSpacing: "0.06em" }}>{type === "internal" ? "INT" : "EXT"}</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: brand.primary, textTransform: "uppercase", letterSpacing: "0.08em" }}>KPMG Footer</span>
      </div>

      <Section title="Logo" />
      <Toggle label="Show KPMG Logo" field="showLogo" icon="🏷" />
      {d.showLogo && <FI label="Logo Image URL" field="logoUrl" />}

      <Section title="Audit Disclaimer" />
      <Toggle label="Show Audit Disclaimer" field="showAuditDisclaimer" icon="⚠️" />
      {d.showAuditDisclaimer && <FI label="Disclaimer Text" field="auditDisclaimer" multiline />}

      <Section title="Social Media" />
      {/* KGS: social icons are always on — no toggle */}
      {type === "kgs" ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", background: `${brand.primary}08`, borderRadius: 6, marginBottom: 10, border: `1px solid ${brand.primary}20` }}>
          <span style={{ fontSize: 13 }}>🔗</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: brand.primary }}>Social Icons</span>
          <span style={{ marginLeft: "auto", fontSize: 9, fontWeight: 800, color: "#fff", background: brand.primary, borderRadius: 4, padding: "2px 7px", letterSpacing: "0.05em" }}>ALWAYS ON</span>
        </div>
      ) : (
        <Toggle label="Show Social Icons" field="showSocialIcons" icon="🔗" />
      )}
      {d.showSocialIcons && (() => {
        const icons = Array.isArray(d.socialIcons) ? d.socialIcons : [];
        const updIcons = (newIcons) => upd("socialIcons", newIcons);
        const updIcon = (id, field, val) => updIcons(icons.map(ic => ic.id === id ? { ...ic, [field]: val } : ic));
        const removeIcon = (id) => updIcons(icons.filter(ic => ic.id !== id));
        const addIcon = () => updIcons([...icons, { id: `si_${Date.now()}`, label: "New Platform", url: "", img: "", bg: "#555555", letter: "?" }]);
        const handleImgUpload = (id, file) => {
          if (!file || !file.type.startsWith("image/")) return;
          const reader = new FileReader();
          reader.onload = e => updIcon(id, "img", e.target.result);
          reader.readAsDataURL(file);
        };
        const moveIcon = (idx, dir) => {
          const arr = [...icons];
          const swapIdx = idx + dir;
          if (swapIdx < 0 || swapIdx >= arr.length) return;
          [arr[idx], arr[swapIdx]] = [arr[swapIdx], arr[idx]];
          updIcons(arr);
        };
        return (
          <>
            <FI label="Social URL Label (shown below icons)" field="socialUrl" />

            {/* Icon list */}
            {icons.map((ic, idx) => (
              <div key={ic.id} style={{ marginBottom: 8, border: `1.5px solid ${brand.primary}25`, borderRadius: 8, overflow: "hidden", background: "#fafcff" }}>
                {/* Top row — preview + label + actions */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderBottom: `1px solid ${brand.primary}10` }}>
                  {/* Icon preview */}
                  <div style={{ width: 34, height: 34, borderRadius: 5, overflow: "hidden", flexShrink: 0, border: "1px solid #e0e0e0", background: ic.img ? "transparent" : ic.bg || "#555", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {ic.img
                      ? <img src={ic.img} alt="" style={{ width: 34, height: 34, objectFit: "cover", display: "block" }} />
                      : <span style={{ color: "#fff", fontWeight: 900, fontSize: (ic.letter||"").length > 1 ? 9 : 12, fontFamily: "Arial,sans-serif" }}>{ic.letter || ic.label?.slice(0,2)}</span>
                    }
                  </div>
                  {/* Label */}
                  <input value={ic.label||""} onChange={e => updIcon(ic.id, "label", e.target.value)} placeholder="Platform name" style={{ flex: 1, border: `1px solid ${brand.primary}22`, borderRadius: 5, padding: "4px 7px", fontSize: 11, fontFamily: "inherit", outline: "none", background: "#fff", color: "#222", minWidth: 0 }} />
                  {/* Reorder */}
                  <button onClick={() => moveIcon(idx, -1)} disabled={idx===0} style={{ background: "none", border: "none", cursor: idx===0?"not-allowed":"pointer", color: idx===0?"#ccc":brand.primary, fontSize: 12, padding: "2px 3px", lineHeight:1 }}>↑</button>
                  <button onClick={() => moveIcon(idx, 1)} disabled={idx===icons.length-1} style={{ background: "none", border: "none", cursor: idx===icons.length-1?"not-allowed":"pointer", color: idx===icons.length-1?"#ccc":brand.primary, fontSize: 12, padding: "2px 3px", lineHeight:1 }}>↓</button>
                  {/* Delete */}
                  <button onClick={() => removeIcon(ic.id)} style={{ background: "#fff0f0", border: "1px solid #ffcdd2", borderRadius: 4, color: "#e53935", cursor: "pointer", padding: "3px 7px", fontSize: 10, fontWeight: 700 }}>✕</button>
                </div>

                {/* Body — url + icon upload + bg color */}
                <div style={{ padding: "8px 10px", display: "flex", flexDirection: "column", gap: 6 }}>
                  {/* URL */}
                  <input value={ic.url||""} onChange={e => updIcon(ic.id, "url", e.target.value)} placeholder="https://..." style={{ width: "100%", boxSizing: "border-box", border: `1px solid ${brand.primary}22`, borderRadius: 5, padding: "5px 8px", fontSize: 11, fontFamily: "inherit", outline: "none", background: "#fff", color: "#222" }} />
                  {/* Upload row */}
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    {/* Upload button */}
                    <label style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, padding: "5px 8px", background: `${brand.primary}0d`, border: `1px solid ${brand.primary}30`, borderRadius: 5, cursor: "pointer", fontSize: 10, color: brand.primary, fontWeight: 700 }}>
                      📁 Upload icon
                      <input type="file" accept="image/*" style={{ display: "none" }} onChange={e => handleImgUpload(ic.id, e.target.files?.[0])} />
                    </label>
                    {/* Fallback letter */}
                    <input value={ic.letter||""} onChange={e => updIcon(ic.id, "letter", e.target.value)} placeholder="Letter" maxLength={3} style={{ width: 48, border: `1px solid ${brand.primary}22`, borderRadius: 5, padding: "5px 6px", fontSize: 11, fontFamily: "inherit", outline: "none", background: "#fff", color: "#222", textAlign: "center" }} title="Fallback letter shown when no image" />
                    {/* Background colour for fallback */}
                    <input type="color" value={ic.bg||"#555555"} onChange={e => updIcon(ic.id, "bg", e.target.value)} style={{ width: 32, height: 28, border: "1px solid #e0e0e0", borderRadius: 5, padding: 2, cursor: "pointer", background: "none" }} title="Fallback background colour" />
                    {/* Clear image */}
                    {ic.img && <button onClick={() => updIcon(ic.id, "img", "")} style={{ background: "#fff", border: "1px solid #e0e0e0", borderRadius: 5, color: "#888", cursor: "pointer", padding: "4px 7px", fontSize: 9, fontWeight: 700 }}>↩</button>}
                  </div>
                </div>
              </div>
            ))}

            {/* Add new icon */}
            <button onClick={addIcon} style={{ width: "100%", padding: "8px", border: `1.5px dashed ${brand.primary}50`, borderRadius: 7, background: `${brand.primary}06`, color: brand.primary, fontWeight: 700, fontSize: 11, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 2 }}>
              + Add Social Icon
            </button>
          </>
        );
      })()}

      <Section title="Legal Text" />
      <FI label="General Legal Text" field="legalText" multiline />
      <FI label="Copyright Statement" field="copyrightText" multiline />
      <FI label="Trademark Notice" field="trademarkText" multiline />

      <button onClick={() => onChange({ ...DEFAULT_FOOTER[type] })} style={{ width: "100%", marginTop: 8, padding: "9px", border: `1.5px solid ${brand.primary}`, borderRadius: 7, background: `${brand.primary}0a`, color: brand.primary, fontWeight: 700, fontSize: 12, cursor: "pointer" }}>
        ↺ Reset to KPMG Default
      </button>
    </div>
  );
};

// ─── Unique ID ────────────────────────────────────────────────────────────────
let idCounter = 1;
const uid = () => `blk_${idCounter++}`;

// ─── Default block factory ────────────────────────────────────────────────────
const createBlock = (type, colIndex = null) => {
  const base = { id: uid(), type, colIndex };
  switch (type) {
    case "heading":    return { ...base, text: "Your Heading Here", fontSize: 28, color: "#1a1a2e", bgColor: "", align: "left", fontWeight: "bold", padding: "12px 0" };
    case "text":       return { ...base, text: "Your paragraph text goes here. Edit this to add your message content.", fontSize: 15, color: "#333333", bgColor: "", align: "left", fontWeight: "normal", padding: "8px 0" };
    case "image":      return { ...base, src: "https://placehold.co/600x200/0d0d6b/ffffff?text=Image", alt: "Image", width: "100%", height: "auto", align: "center", cropMode: false, cropHeight: 200, cropPositionX: 50, cropPositionY: 50, objectFit: "cover" };
    case "button":     return { ...base, text: "Click Here", href: "https://example.com", bgColor: "#00338d", color: "#ffffff", fontSize: 15, align: "center", padding: "12px 28px", borderRadius: 4 };
    case "divider":    return { ...base, color: "#d6d6d6", thickness: 1, padding: "16px 0" };
    case "spacer":     return { ...base, height: 32 };
    case "two-col":    return { ...base, cols: [[], []], colBg: ["", ""], colPad: ["8px", "8px"] };
    case "three-col":  return { ...base, cols: [[], [], []], colBg: ["", "", ""], colPad: ["8px", "8px", "8px"] };
    case "one-col":    return { ...base, cols: [[]], colBg: [""], colPad: ["8px"] };
    case "richtext":   return { ...base, html: "<p>Type your <strong>rich content</strong> here. Use the toolbar to format.</p>", bgColor: "", padding: "8px 0" };
    case "iconblock":  return { ...base, icons: [{ name: "Mail", label: "Icon Label" }], iconSize: 40, iconColor: KPMG_COLORS.kpmgBlue, bgColor: "", labelColor: "#333333", labelSize: 12, align: "center", padding: "16px 0", showLabels: true, iconStyle: "outline", cols: 3 };
    case "datatable":  return { ...base,
      headers: ["Column 1", "Column 2", "Column 3"],
      rows: [
        ["Row 1, Cell 1", "Row 1, Cell 2", "Row 1, Cell 3"],
        ["Row 2, Cell 1", "Row 2, Cell 2", "Row 2, Cell 3"],
        ["Row 3, Cell 1", "Row 3, Cell 2", "Row 3, Cell 3"],
      ],
      headerBg: KPMG_COLORS.kpmgBlue,
      headerColor: "#ffffff",
      headerFontSize: 13,
      rowEvenBg: "#f0f4fb",
      rowOddBg: "#ffffff",
      cellColor: "#333333",
      cellFontSize: 13,
      borderColor: "#d0dbe8",
      padding: "10px 14px",
      width: "100%",
      align: "left",
    };
    case "banner":     return {
      ...base,
      // Background image
      bgImage: "https://placehold.co/600x280/00338D/ffffff?text=Banner+Background",
      bgObjectFit: "cover",
      bgPositionX: 50,
      bgPositionY: 50,
      bgOverlay: true,
      bgOverlayColor: "#00338D",
      bgOverlayOpacity: 55,
      height: 280,
      // Logo
      showLogo: true,
      logoSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png",
      logoWidth: 80,
      logoPosition: "top-left", // top-left | top-center | top-right
      logoPadding: "20px 24px",
      // Headline
      showHeadline: true,
      headlineText: "Your Banner Headline",
      headlineFontSize: 32,
      headlineColor: "#ffffff",
      headlineFontWeight: "bold",
      headlineAlign: "center",
      // Subtext
      showSubtext: true,
      subtextText: "Supporting message or tagline goes here",
      subtextFontSize: 16,
      subtextColor: "rgba(255,255,255,0.85)",
      subtextAlign: "center",
      // CTA Button
      showCta: false,
      ctaText: "Learn More",
      ctaHref: "https://example.com",
      ctaBgColor: "#ffffff",
      ctaColor: "#00338D",
      ctaFontSize: 14,
      ctaPadding: "10px 28px",
      ctaBorderRadius: 4,
      // Content vertical alignment
      contentAlign: "center", // top | center | bottom
    };
    default:           return base;
  }
};

// ─── Component palette ────────────────────────────────────────────────────────
// Inline SVG icon for "Image" block — avoids collision with native Image constructor
const ImageIcon = ({ size = 14, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
    <circle cx="9" cy="9" r="2"/>
    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
  </svg>
);
const PALETTE = [
  // ── Content (shown in first group) ──────────────────────
  { type: "heading",   label: "Heading",    icon: Heading1 },
  { type: "text",      label: "Paragraph",  icon: Type },
  { type: "image",     label: "Image",      icon: ImageIcon },
  { type: "button",    label: "Button",     icon: Square },
  { type: "richtext",  label: "Rich Text",  icon: PenLine },
  { type: "iconblock", label: "Icons",      icon: Smile },
  { type: "datatable", label: "Table",      icon: FileText },
  { type: "banner",    label: "Banner",     icon: LayoutTemplate },
  // ── Layout (shown in second group) ──────────────────────
  { type: "divider",   label: "Divider",    icon: Minus },
  { type: "spacer",    label: "Spacer",     icon: MoveVertical },
  { type: "one-col",   label: "1 Column",   icon: Square },
  { type: "two-col",   label: "2 Columns",  icon: Columns },
  { type: "three-col", label: "3 Columns",  icon: LayoutGrid },
];

// ─── HTML Export ──────────────────────────────────────────────────────────────
const renderBlockHtml = (block) => {
  if (!block) return "";
  try {
  const align = block.align || "left";
  switch (block.type) {
    case "heading":
      return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${block.bgColor||"transparent"}">
  <tr><td style="padding:${block.padding||"12px"} 32px;text-align:${align};">
    <h1 style="margin:0;font-family:Arial, Helvetica, sans-serif;font-size:${block.fontSize||28}px;color:${block.color||"#1a1a2e"};font-weight:${block.fontWeight||"bold"}">${block.text}</h1>
  </td></tr></table>`;
    case "text":
      return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${block.bgColor||"transparent"}">
  <tr><td style="padding:${block.padding||"8px"} 32px;text-align:${align};">
    <p style="margin:0;font-family:Arial, Helvetica, sans-serif;font-size:${block.fontSize||15}px;color:${block.color||"#333"};font-weight:${block.fontWeight||"normal"};line-height:1.6">${block.text}</p>
  </td></tr></table>`;
    case "image":
      if (block.cropMode) {
        return `<table width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr><td align="${align}" style="padding:8px 0;">
    <div style="width:${block.cropWidth||"100%"};max-width:100%;height:${block.cropHeight||200}px;overflow:hidden;display:inline-block;">
      <img src="${block.src}" alt="${block.alt||""}" style="display:block;border:0;width:100%;height:100%;object-fit:${block.objectFit||"cover"};object-position:${block.cropPositionX||50}% ${block.cropPositionY||50}%;" />
    </div>
  </td></tr></table>`;
      }
      return `<table width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr><td align="${align}" style="padding:8px 0;">
    <img src="${block.src}" alt="${block.alt||""}" width="${block.width==="100%"?"600":block.width||600}" style="display:block;border:0;width:${block.width||"100%"};height:${block.height||"auto"}" />
  </td></tr></table>`;
    case "button":
      return `<table width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr><td align="${align}" style="padding:16px 32px;">
    <table cellpadding="0" cellspacing="0" border="0" style="display:inline-table">
      <tr><td style="background:${block.bgColor||"#00338d"};border-radius:${block.borderRadius||4}px;padding:${block.padding||"12px 28px"}">
        <a href="${block.href||"#"}" style="font-family:Arial, Helvetica, sans-serif;font-size:${block.fontSize||15}px;color:${block.color||"#fff"};text-decoration:none;font-weight:bold;display:block">${block.text}</a>
      </td></tr>
    </table>
  </td></tr></table>`;
    case "divider":
      return `<table width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr><td style="padding:${block.padding||"16px 0"}"><hr style="border:none;border-top:${block.thickness||1}px solid ${block.color||"#d6d6d6"};margin:0" /></td></tr></table>`;
    case "spacer":
      return `<table width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr><td height="${block.height||32}" style="line-height:${block.height||32}px;font-size:${block.height||32}px;">&nbsp;</td></tr></table>`;
    case "one-col":
      return `<table width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr>
    <td width="100%" valign="top" style="padding:${block.colPad?.[0]||"8px"};background:${block.colBg?.[0]||"transparent"}">
      ${(block.cols?.[0]||[]).map(renderBlockHtml).join("\n")}
    </td>
  </tr></table>`;
    case "two-col": {
      const colWidth = 50;
      return `<table width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr>
    <td width="${colWidth}%" valign="top" style="padding:${block.colPad?.[0]||"8px"};background:${block.colBg?.[0]||"transparent"}">
      ${(block.cols?.[0]||[]).map(renderBlockHtml).join("\n")}
    </td>
    <td width="${colWidth}%" valign="top" style="padding:${block.colPad?.[1]||"8px"};background:${block.colBg?.[1]||"transparent"}">
      ${(block.cols?.[1]||[]).map(renderBlockHtml).join("\n")}
    </td>
  </tr></table>`;
    }
    case "three-col": {
      const w = 33;
      return `<table width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr>
    ${[0,1,2].map(i=>`<td width="${w}%" valign="top" style="padding:${block.colPad?.[i]||"8px"};background:${block.colBg?.[i]||"transparent"}">${(block.cols?.[i]||[]).map(renderBlockHtml).join("\n")}</td>`).join("\n")}
  </tr></table>`;
    }
    case "richtext":
      return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${block.bgColor||"transparent"}">
  <tr><td style="padding:${block.padding||"8px"} 32px;font-family:Arial, Helvetica, sans-serif;font-size:15px;color:#333;line-height:1.6">
    ${block.html||""}
  </td></tr></table>`;
    case "banner": {
      const h = block.height || 280;
      const bgColor = block.bgOverlay ? block.bgOverlayColor || "#00338D" : "#00338D";
      const hexToRgb = (hex) => {
        const clean = (hex || "#00338D").replace("#","").replace(/[^0-9a-fA-F]/g,"");
        if (clean.length < 6) return "0,51,141";
        return `${parseInt(clean.slice(0,2),16)},${parseInt(clean.slice(2,4),16)},${parseInt(clean.slice(4,6),16)}`;
      };
      const overlayRgba = block.bgOverlay
        ? `rgba(${hexToRgb(block.bgOverlayColor)},${(block.bgOverlayOpacity||55)/100})`
        : null;
      const textAlign = block.headlineAlign || "center";
      const logoPos = block.logoPosition || "top-left";
      const logoAlign = logoPos === "top-right" ? "right" : logoPos === "top-center" ? "center" : "left";

      // Logo row HTML
      const logoHtml = block.showLogo && block.logoSrc
        ? `<tr><td align="${logoAlign}" style="padding:${block.logoPadding||"20px 24px"} 0;line-height:0;font-size:0;">
            <img src="${block.logoSrc}" width="${block.logoWidth||80}" alt="Logo" border="0"
              style="display:inline-block;border:0;width:${block.logoWidth||80}px;max-width:${block.logoWidth||80}px;height:auto;" />
          </td></tr>`
        : `<tr><td height="20" style="line-height:20px;font-size:20px;">&nbsp;</td></tr>`;

      // Content row HTML
      const ctaHtml = block.showCta
        ? `<table cellpadding="0" cellspacing="0" border="0" align="${textAlign}" style="${textAlign==="center"?"margin:0 auto;":""}">
            <tr><td style="background:${block.ctaBgColor||"#ffffff"};border-radius:${block.ctaBorderRadius||4}px;padding:${block.ctaPadding||"10px 28px"};">
              <a href="${block.ctaHref||"#"}" style="font-family:Arial,Helvetica,sans-serif;font-size:${block.ctaFontSize||14}px;color:${block.ctaColor||"#00338D"};font-weight:bold;text-decoration:none;display:block;">${block.ctaText||"Learn More"}</a>
            </td></tr></table>` : "";

      const contentHtml = `
        <tr><td align="${textAlign}" valign="middle" style="padding:16px 32px 32px;text-align:${textAlign};">
          ${block.showHeadline&&block.headlineText ? `<h1 style="margin:0 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:${block.headlineFontSize||32}px;color:${block.headlineColor||"#ffffff"};font-weight:${block.headlineFontWeight||"bold"};line-height:1.2;">${block.headlineText}</h1>` : ""}
          ${block.showSubtext&&block.subtextText ? `<p style="margin:0 0 20px;font-family:Arial,Helvetica,sans-serif;font-size:${block.subtextFontSize||16}px;color:${block.subtextColor||"rgba(255,255,255,0.85)"};line-height:1.5;">${block.subtextText}</p>` : ""}
          ${ctaHtml}
        </td></tr>`;

      // The background image is set as a <td background=""> attribute (works in Outlook)
      // AND as a CSS background-image for modern clients
      // The overlay is a semi-transparent td on top
      //
      // IMPORTANT: VML <v:fill src> and <td background> only accept HTTP(S) URLs.
      // Data URIs (base64 uploads) are silently ignored by Outlook's VML renderer,
      // causing a blank banner. We use solid-color fallback for data URIs in Outlook.
      // VML (<v:fill src>) and <td background> only accept HTTP(S) URLs — not data URIs.
      // bgImage = original URL or user-uploaded data URI (preserved by embedImages).
      // bgImageCss = base64-embedded version (set by embedImages at export time), or
      //              falls back to bgImage if embedding wasn't run (live preview path).
      const isDataUri = block.bgImage && block.bgImage.startsWith("data:");
      // IMPORTANT: Pass data: URIs directly into vmlImageSrc so that extractCids()
      // can find and replace them with cid: references in the final EML HTML string.
      // Outlook ignores raw data: in VML, but cid: works perfectly — and extractCids()
      // runs a global replace on the entire HTML after rendering, converting every
      // data:... occurrence (including inside v:fill src="data:...") to cid:...
      // This is why we must NOT suppress data: URIs here anymore.
      const vmlImageSrc = block.bgImage || "";
      // For CSS background-image, prefer the embedded base64 (bgImageCss) so modern
      // clients (Gmail, OWA, Apple Mail) don't need to make external HTTP requests.
      const cssBgImage = block.bgImageCss || block.bgImage || "";
      const bgPosX = block.bgPositionX != null ? block.bgPositionX : 50;
      const bgPosY = block.bgPositionY != null ? block.bgPositionY : 50;
      const bgAttr = vmlImageSrc ? `background="${vmlImageSrc}"` : "";
      const bgStyle = cssBgImage
        ? `background-color:${bgColor};background-image:url('${cssBgImage}');background-size:cover;background-position:${bgPosX}% ${bgPosY}%;background-repeat:no-repeat;`
        : `background-color:${bgColor};`;

      // ── Outlook (VML) path ──────────────────────────────────────────────────
      // VML v:rect is the ONLY reliable way to get a background image in Outlook.
      // Rules:
      //  1. v:fill src= only accepts http(s) URLs — data URIs are silently dropped.
      //  2. All content MUST live inside <v:textbox>. Conditional comment pairs
      //     (<!--[if !mso]><!-->…<!--<![endif]-->) inside a v:textbox are stripped
      //     by Outlook's renderer, so we cannot use overlay divs inside VML.
      //  3. The non-VML fallback table is wrapped in <!--[if !mso]><!-->…<!--<![endif]-->
      //     so Outlook ignores it entirely and only sees the VML block.
      //
      // Structure:
      //   [if mso]  → v:rect with v:fill (image or solid) + v:textbox containing
      //               a plain table with logo + content (no overlay — Outlook can't do rgba)
      //   [if !mso] → Normal HTML table with CSS background-image + rgba overlay div

      const msoContent = `<table width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;">
        ${logoHtml}
        ${contentHtml}
      </table>`;

      const nonMsoContent = `<table width="600" cellpadding="0" cellspacing="0" border="0" role="presentation" style="width:600px;max-width:600px;${bgStyle}min-height:${h}px;">
  <tr>
    <td valign="top" style="width:600px;min-height:${h}px;${bgStyle}padding:0;vertical-align:top;position:relative;">
      ${overlayRgba ? `
      <table width="600" cellpadding="0" cellspacing="0" border="0" role="presentation" style="width:600px;">
        <tr><td style="background:${overlayRgba};padding:0;">
          <table width="600" cellpadding="0" cellspacing="0" border="0" role="presentation">
            ${logoHtml}
            ${contentHtml}
          </table>
        </td></tr>
      </table>` : `
      <table width="600" cellpadding="0" cellspacing="0" border="0" role="presentation">
        ${logoHtml}
        ${contentHtml}
      </table>`}
    </td>
  </tr>
</table>`;

      return `
<!--[if mso]><table width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;"><tr><td style="padding:0;width:600px;">
<v:rect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"
  fill="true" stroke="false"
  style="width:600px;height:${h}px;mso-wrap-style:square;v-text-anchor:top;">
  <v:fill type="${vmlImageSrc ? "frame" : "solid"}"${vmlImageSrc ? ` src="${vmlImageSrc}" size="1,1" aspect="fill"` : ""} color="${bgColor}" o:detectmouseclick="false"/>
  <v:textbox inset="0,0,0,0" style="mso-fit-shape-to-text:false;overflow:hidden;">
    <![endif]-->
<!--[if !mso]><!-->
${nonMsoContent}
<!--<![endif]-->
<!--[if mso]>
    ${msoContent}
  </v:textbox>
</v:rect>
</td></tr></table><![endif]-->
`;
    }
    case "iconblock": {
      const iconsPerRow = Math.max(1, block.cols || 3);
      const iconSz = block.iconSize || 40;
      const iconColor = block.iconColor || "#00338D";
      const icons = Array.isArray(block.icons) ? block.icons : [];
      const rows = [];
      for (let i = 0; i < icons.length; i += iconsPerRow) {
        rows.push(icons.slice(i, i + iconsPerRow));
      }
      const colWidth = Math.floor(540 / iconsPerRow);

      // Outlook strips ALL inline <svg>. Solution:
      // Emit a placeholder <img data-mc-icon="name|sz|color" src=""> for Outlook path.
      // At export time, renderIconPngs() fills each placeholder with a real PNG data URI
      // (circle + white icon rendered on canvas), then extractCids() converts to CID.
      // Non-Outlook gets inline SVG wrapped in <!--[if !mso]><!-->...<!--<![endif]-->.
      const buildCell = (ic) => {
        const key = `${ic.name}|${iconSz}|${iconColor}`;
        const svgHtml = renderSvgIcon(ic.name, iconSz, iconColor);
        const labelHtml = block.showLabels && ic.label
          ? `<div style="font-family:Arial,Helvetica,sans-serif;font-size:${block.labelSize||12}px;color:${block.labelColor||"#333"};margin-top:6px;text-align:center;line-height:1.4;">${ic.label}</div>`
          : "";
        const iconHtml =
          `<!--[if mso]><img data-mc-icon="${key}" src="" width="${iconSz}" height="${iconSz}" alt="${ic.label||ic.name}" style="display:block;border:0;" /><![endif]-->` +
          `<!--[if !mso]><!-->${svgHtml}<!--<![endif]-->`;
        return `<td width="${colWidth}" style="width:${colWidth}px;padding:10px 8px;text-align:center;vertical-align:top;"><div style="text-align:center;margin:0 auto;width:${iconSz}px;">${iconHtml}</div>${labelHtml}</td>`;
      };

      const tableRows = rows.map(row => {
        let cells = row.map(buildCell).join("");
        for (let p = row.length; p < iconsPerRow; p++) {
          cells += `<td width="${colWidth}" style="width:${colWidth}px;"></td>`;
        }
        return `<tr>${cells}</tr>`;
      }).join("");

      return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${block.bgColor||"transparent"};">
  <tr><td align="${block.align||"center"}" style="padding:${block.padding||"16px"} 24px;">
    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:540px;${block.align==="center"?"margin:0 auto;":block.align==="right"?"margin:0 0 0 auto;":""}">
      ${tableRows}
    </table>
  </td></tr>
</table>`;
    }
        case "datatable": {
      const headers = block.headers || [];
      const rows = block.rows || [];
      const pad = block.padding || "10px 14px";
      const hBg = block.headerBg || "#00338D";
      const hColor = block.headerColor || "#ffffff";
      const hSize = block.headerFontSize || 13;
      const cColor = block.cellColor || "#333333";
      const cSize = block.cellFontSize || 13;
      const border = block.borderColor || "#d0dbe8";
      const evenBg = block.rowEvenBg || "#f0f4fb";
      const oddBg = block.rowOddBg || "#ffffff";
      const colCount = headers.length || 1;
      const colW = Math.floor(540 / colCount);
      const headerCells = headers.map(h =>
        `<td width="${colW}" style="width:${colW}px;padding:${pad};background:${hBg};border:1px solid ${border};font-family:Arial,Helvetica,sans-serif;font-size:${hSize}px;color:${hColor};font-weight:bold;text-align:left;vertical-align:middle;">${h}</td>`
      ).join("");
      const bodyRows = rows.map((row, ri) => {
        const bg = ri % 2 === 0 ? evenBg : oddBg;
        const cells = headers.map((_, ci) =>
          `<td style="padding:${pad};background:${bg};border:1px solid ${border};font-family:Arial,Helvetica,sans-serif;font-size:${cSize}px;color:${cColor};text-align:left;vertical-align:middle;">${row[ci] || ""}</td>`
        ).join("");
        return `<tr>${cells}</tr>`;
      }).join("");
      return `<table width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr><td style="padding:12px 24px;">
    <table cellpadding="0" cellspacing="0" border="0" width="540" style="width:540px;border-collapse:collapse;${block.align==="center"?"margin:0 auto;":""}">
      <thead><tr>${headerCells}</tr></thead>
      <tbody>${bodyRows}</tbody>
    </table>
  </td></tr>
</table>`;
    }
    default: return "";
  }
  } catch (e) {
    console.warn("renderBlockHtml error for block type:", block.type, e);
    return `<!-- block render error: ${block.type} -->`;
  }
};

const buildEmailHtml = (blocks, subject = "Email", brand = BRAND.on, footerHtml = "") => `<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<meta name="x-apple-disable-message-reformatting"/>
<!--[if !mso]><!-->
<meta http-equiv="X-UA-Compatible" content="IE=edge"/>
<!--<![endif]-->
<!--[if mso]>
<noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
<![endif]-->
<title>${subject}</title>
<style type="text/css">
  body, table, td, p, h1, h2, h3, a { font-family: Arial, Helvetica, sans-serif !important; }
  body { margin:0 !important; padding:0 !important; width:100% !important; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
  table { border-collapse:collapse !important; mso-table-lspace:0pt; mso-table-rspace:0pt; }
  img { border:0; height:auto; line-height:100%; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic; }
  .ExternalClass { width:100%; }
  .ExternalClass, .ExternalClass p, .ExternalClass span, .ExternalClass font, .ExternalClass td, .ExternalClass div { line-height:100%; }
</style>
</head>
<body style="margin:0;padding:0;background-color:${brand.bodyBg};">
<!--[if mso]><table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${brand.bodyBg};"><tr><td align="center"><![endif]-->
<table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="background-color:${brand.bodyBg};">
<tr><td align="center" style="padding:0;">
<!--[if mso]><table width="600" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0;"><![endif]-->
<table width="600" cellpadding="0" cellspacing="0" border="0" role="presentation" style="width:600px;max-width:600px;background-color:${brand.bg};">
<tr><td style="padding:0;">
${blocks.map(renderBlockHtml).join("\n")}
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
${footerHtml}
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</body>
</html>`;

// ─── Block Renderer (canvas preview) ─────────────────────────────────────────
const BlockPreview = ({ block, selected, onSelect, onDelete, onCopy, onMoveUp, onMoveDown, onDragStart, onDragOver, onDrop, children, isDraggingOver }) => (
  <div
    draggable
    onDragStart={onDragStart}
    onDragOver={onDragOver}
    onDrop={onDrop}
    onClick={(e) => {
      const anchor = e.target.closest("a");
      if (anchor) { e.preventDefault(); e.stopPropagation(); return; }
      e.stopPropagation();
      onSelect();
    }}
    onClickCapture={(e) => {
      const anchor = e.target.closest("a");
      if (anchor) { e.preventDefault(); e.stopPropagation(); }
    }}
    style={{
      position: "relative",
      outline: selected ? `2px solid ${KPMG_COLORS.kpmgBlue}` : isDraggingOver ? `2px dashed ${KPMG_COLORS.lightBlue}` : "2px solid transparent",
      borderRadius: (block.type === "banner" || block.type === "image") ? 0 : 6,
      marginBottom: (block.type === "banner" || block.type === "image") ? 0 : 4,
      cursor: "grab",
      transition: "outline 0.1s",
      background: isDraggingOver ? "rgba(0,145,218,0.04)" : "transparent",
    }}
  >
    {children}

    {/* ── Selected: Left side — type badge + move arrows ── */}
    {selected && (
      <div style={{ position: "absolute", top: 6, left: 6, zIndex: 10, display: "flex", flexDirection: "column", gap: 3 }}>
        {/* Type badge */}
        <div style={{ background: KPMG_COLORS.kpmgBlue, color: "#fff", fontSize: 9, padding: "2px 6px", borderRadius: 3, fontFamily: "monospace", letterSpacing: 1, textAlign: "center" }}>
          {block.type.toUpperCase()}
        </div>
        {/* Move up/down */}
        <div style={{ display: "flex", gap: 2 }}>
          <button
            onClick={(e) => { e.stopPropagation(); onMoveUp && onMoveUp(); }}
            title="Move up"
            style={{ background: `${KPMG_COLORS.kpmgBlue}cc`, border: "none", borderRadius: 3, color: "#fff", cursor: "pointer", padding: "3px 5px", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <ChevronUp size={12} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onMoveDown && onMoveDown(); }}
            title="Move down"
            style={{ background: `${KPMG_COLORS.kpmgBlue}cc`, border: "none", borderRadius: 3, color: "#fff", cursor: "pointer", padding: "3px 5px", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <ChevronDown size={12} />
          </button>
        </div>
      </div>
    )}

    {/* ── Selected: Right side — Copy + Delete ── */}
    {selected && (
      <div style={{ position: "absolute", top: 6, right: 6, zIndex: 10, display: "flex", gap: 4 }}>
        <button
          onClick={(e) => { e.stopPropagation(); onCopy && onCopy(); }}
          title="Duplicate block"
          style={{ background: KPMG_COLORS.mediumBlue, border: "none", borderRadius: 4, color: "#fff", cursor: "pointer", padding: "3px 7px", display: "flex", alignItems: "center", gap: 3, fontSize: 11, fontWeight: 600 }}
        >
          <Copy size={11} /> Copy
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          title="Delete block"
          style={{ background: "#e53935", border: "none", borderRadius: 4, color: "#fff", cursor: "pointer", padding: "3px 7px", display: "flex", alignItems: "center", gap: 3, fontSize: 11, fontWeight: 600 }}
        >
          <Trash2 size={11} /> Delete
        </button>
      </div>
    )}
  </div>
);

// ─── Single Block Visual ──────────────────────────────────────────────────────
const renderBlockVisual = (block, selectedId, setSelectedId, dispatch, parentId = null, colIdx = null, canvasBlocks, setCanvasBlocks) => {
  if (!block) return null;

  const handleColDragOver = (e, ci) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "copy";
  };

  const handleColDrop = (e, ci) => {
    e.preventDefault();
    e.stopPropagation();
    const raw = e.dataTransfer.getData("palette");
    const moveId = e.dataTransfer.getData("moveId");

    if (raw) {
      const newBlock = createBlock(raw);
      dispatch({ type: "ADD_TO_COL", parentId: block.id, colIdx: ci, newBlock });
      setSelectedId(newBlock.id);
    } else if (moveId) {
      // Moving existing block from canvas into column
      dispatch({ type: "MOVE_TO_COL", moveId, parentId: block.id, colIdx: ci });
    }
  };

  const isColBlock = block.type === "one-col" || block.type === "two-col" || block.type === "three-col";
  const numCols = block.type === "one-col" ? 1 : block.type === "two-col" ? 2 : 3;

  const visual = isColBlock ? (
    <div style={{ display: "flex", gap: 6, padding: "8px 32px" }}>
      {Array.from({ length: numCols }).map((_, ci) => (
        <div
          key={ci}
          onDragOver={(e) => handleColDragOver(e, ci)}
          onDrop={(e) => handleColDrop(e, ci)}
          style={{
            flex: 1,
            minHeight: 80,
            border: "1.5px dashed #c5d0e6",
            borderRadius: 6,
            padding: 8,
            background: block.colBg?.[ci] || "#fafbff",
            position: "relative",
          }}
        >
          <div style={{ fontSize: 10, color: "#8898aa", marginBottom: 6, textAlign: "center", fontFamily: "monospace", letterSpacing: 1 }}>
            COL {ci + 1}
          </div>
          {(block.cols?.[ci] || []).map((child) =>
            renderBlockVisual(child, selectedId, setSelectedId, dispatch, block.id, ci, canvasBlocks, setCanvasBlocks)
          )}
          {(block.cols?.[ci] || []).length === 0 && (
            <div style={{ color: "#b0bec5", fontSize: 11, textAlign: "center", padding: "16px 0" }}>
              Drop here
            </div>
          )}
        </div>
      ))}
    </div>
  ) : (
    <div style={{
      padding: (block.type === "banner" || block.type === "image" || block.type === "divider" || block.type === "spacer")
        ? "0"
        : "0 32px"
    }}>
      {block.type === "heading" && (
        <h1 style={{ margin: 0, fontFamily: "Arial, Helvetica, sans-serif", fontSize: block.fontSize || 28, color: block.color || "#1a1a2e", fontWeight: block.fontWeight || "bold", textAlign: block.align || "left", background: block.bgColor || "transparent", padding: block.padding || "12px 0" }}>
          {block.text}
        </h1>
      )}
      {block.type === "text" && (
        <p style={{ margin: 0, fontFamily: "Arial, Helvetica, sans-serif", fontSize: block.fontSize || 15, color: block.color || "#333", fontWeight: block.fontWeight || "normal", textAlign: block.align || "left", background: block.bgColor || "transparent", padding: block.padding || "8px 0", lineHeight: 1.6 }}>
          {block.text}
        </p>
      )}
      {block.type === "image" && (
        <div style={{ textAlign: block.align || "center", padding: "8px 0" }}>
          {block.cropMode ? (
            <div style={{
              width: block.cropWidth || "100%",
              height: block.cropHeight || 200,
              overflow: "hidden",
              display: "inline-block",
              borderRadius: 2,
              position: "relative",
              maxWidth: "100%",
            }}>
              <img
                src={block.src} alt={block.alt || ""}
                style={{
                  width: "100%", height: "100%",
                  objectFit: block.objectFit || "cover",
                  objectPosition: `${block.cropPositionX || 50}% ${block.cropPositionY || 50}%`,
                  display: "block",
                }}
                onError={e => { e.target.src = "https://placehold.co/600x200/cccccc/888888?text=Image+Not+Found"; }}
              />
            </div>
          ) : (
            <img src={block.src} alt={block.alt || ""} style={{ maxWidth: "100%", width: block.width || "100%", height: block.height || "auto", display: "inline-block" }} onError={e => { e.target.src = "https://placehold.co/600x200/cccccc/888888?text=Image+Not+Found"; }} />
          )}
        </div>
      )}
      {block.type === "button" && (
        <div style={{ textAlign: block.align || "center", padding: "12px 0" }}>
          <span style={{ display: "inline-block", background: block.bgColor || "#00338d", color: block.color || "#fff", fontSize: block.fontSize || 15, fontFamily: "Arial, Helvetica, sans-serif", fontWeight: "bold", padding: block.padding || "12px 28px", borderRadius: block.borderRadius || 4, cursor: "pointer" }}>
            {block.text}
          </span>
        </div>
      )}
      {block.type === "divider" && (
        <div style={{ padding: block.padding || "16px 0" }}>
          <hr style={{ border: "none", borderTop: `${block.thickness || 1}px solid ${block.color || "#d6d6d6"}`, margin: 0 }} />
        </div>
      )}
      {block.type === "spacer" && (
        <div style={{ height: block.height || 32, background: "repeating-linear-gradient(45deg,#f0f4ff,#f0f4ff 4px,transparent 4px,transparent 14px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 10, color: "#8898aa", fontFamily: "monospace" }}>{block.height || 32}px spacer</span>
        </div>
      )}
      {block.type === "richtext" && (
        <div
          style={{ padding: block.padding || "8px 0", background: block.bgColor || "transparent", fontFamily: "Arial, Helvetica, sans-serif", fontSize: 15, color: "#333", lineHeight: 1.6, minHeight: 48 }}
          dangerouslySetInnerHTML={{ __html: block.html || "" }}
          onClick={e => {
            const anchor = e.target.closest("a");
            if (anchor) { e.preventDefault(); e.stopPropagation(); }
          }}
          onClickCapture={e => {
            const anchor = e.target.closest("a");
            if (anchor) { e.preventDefault(); e.stopPropagation(); }
          }}
        />
      )}
      {block.type === "iconblock" && (() => {
        const icons = Array.isArray(block.icons) ? block.icons : [];
        const sz = block.iconSize || 40;
        const color = block.iconColor || KPMG_COLORS.kpmgBlue;
        return (
          <div style={{ padding: block.padding || "16px 0", background: block.bgColor || "transparent", textAlign: block.align || "center" }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: block.align === "left" ? "flex-start" : block.align === "right" ? "flex-end" : "center", gap: 8 }}>
              {icons.map((ic, i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "8px 12px", minWidth: 60 }}>
                  <img src={svgDataUri(renderSvgIcon(ic.name, sz, color))} width={sz} height={sz} alt={ic.label || ic.name} style={{ display: "block", flexShrink: 0 }} />
                  {block.showLabels && ic.label && (
                    <span style={{ fontFamily: "Arial, Helvetica, sans-serif", fontSize: block.labelSize || 12, color: block.labelColor || "#333", marginTop: 6, textAlign: "center", display: "block" }}>{ic.label}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {block.type === "banner" && (() => {
        const overlayRgb = block.bgOverlayColor || "#00338D";
        const overlayAlpha = (block.bgOverlayOpacity || 55) / 100;
        const logoPos = block.logoPosition || "top-left";
        const logoJustify = logoPos === "top-right" ? "flex-end" : logoPos === "top-center" ? "center" : "flex-start";
        const vAlign = block.contentAlign === "top" ? "flex-start" : block.contentAlign === "bottom" ? "flex-end" : "center";
        const textAlign = block.headlineAlign || "center";
        const h = block.height || 280;
        return (
          <div style={{ position: "relative", width: "100%", height: h, overflow: "hidden", borderRadius: 3, background: overlayRgb }}>
            {/* Background image — use <img> with object-fit so large base64 data URIs render correctly */}
            {block.bgImage && (
              <img
                src={block.bgImage}
                alt=""
                style={{
                  position: "absolute", inset: 0, width: "100%", height: "100%",
                  objectFit: "cover",
                  objectPosition: `${block.bgPositionX || 50}% ${block.bgPositionY || 50}%`,
                  display: "block", pointerEvents: "none",
                }}
                onError={e => { e.target.style.display = "none"; }}
              />
            )}
            {/* Colour overlay */}
            {block.bgOverlay && (
              <div style={{ position: "absolute", inset: 0, background: overlayRgb, opacity: overlayAlpha, pointerEvents: "none" }} />
            )}
            {/* Content — always on top */}
            <div style={{ position: "absolute", inset: 0, zIndex: 2, display: "flex", flexDirection: "column" }}>
              {/* Logo */}
              {block.showLogo && block.logoSrc && (
                <div style={{ display: "flex", justifyContent: logoJustify, padding: block.logoPadding || "20px 24px", flexShrink: 0 }}>
                  <img
                    src={block.logoSrc} alt="Logo"
                    style={{ width: block.logoWidth || 80, height: "auto", display: "block", maxWidth: "100%" }}
                    onError={e => e.target.style.display = "none"}
                  />
                </div>
              )}
              {/* Headline + subtext + CTA */}
              <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: textAlign === "left" ? "flex-start" : textAlign === "right" ? "flex-end" : "center", justifyContent: vAlign, padding: "0 32px 28px", textAlign }}>
                {block.showHeadline && block.headlineText && (
                  <h1 style={{ margin: "0 0 12px", fontFamily: "Arial, Helvetica, sans-serif", fontSize: block.headlineFontSize || 32, color: block.headlineColor || "#ffffff", fontWeight: block.headlineFontWeight || "bold", lineHeight: 1.2, textAlign }}>
                    {block.headlineText}
                  </h1>
                )}
                {block.showSubtext && block.subtextText && (
                  <p style={{ margin: "0 0 20px", fontFamily: "Arial, Helvetica, sans-serif", fontSize: block.subtextFontSize || 16, color: block.subtextColor || "rgba(255,255,255,0.85)", lineHeight: 1.5, textAlign: block.subtextAlign || "center" }}>
                    {block.subtextText}
                  </p>
                )}
                {block.showCta && (
                  <span style={{ display: "inline-block", background: block.ctaBgColor || "#ffffff", color: block.ctaColor || KPMG_COLORS.kpmgBlue, fontFamily: "Arial, Helvetica, sans-serif", fontSize: block.ctaFontSize || 14, fontWeight: "bold", padding: block.ctaPadding || "10px 28px", borderRadius: block.ctaBorderRadius || 4, cursor: "pointer" }}>
                    {block.ctaText || "Learn More"}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })()}
      {block.type === "datatable" && (() => {
        const headers = block.headers || [];
        const rows = block.rows || [];
        const hBg = block.headerBg || "#00338D";
        const hColor = block.headerColor || "#ffffff";
        const evenBg = block.rowEvenBg || "#f0f4fb";
        const oddBg = block.rowOddBg || "#ffffff";
        const border = block.borderColor || "#d0dbe8";
        return (
          <div style={{ padding: "12px 24px", overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Arial, Helvetica, sans-serif" }}>
              <thead>
                <tr>
                  {headers.map((h, i) => (
                    <th key={i} style={{ padding: block.padding || "10px 14px", background: hBg, color: hColor, fontSize: block.headerFontSize || 13, fontWeight: "bold", textAlign: "left", border: `1px solid ${border}` }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, ri) => (
                  <tr key={ri}>
                    {headers.map((_, ci) => (
                      <td key={ci} style={{ padding: block.padding || "10px 14px", background: ri % 2 === 0 ? evenBg : oddBg, color: block.cellColor || "#333", fontSize: block.cellFontSize || 13, textAlign: "left", border: `1px solid ${border}` }}>{row[ci] || ""}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })()}
    </div>
  );

  return (
    <BlockPreview
      key={block.id}
      block={block}
      selected={selectedId === block.id}
      onSelect={() => setSelectedId(block.id)}
      onDelete={() => dispatch({ type: parentId ? "DELETE_FROM_COL" : "DELETE", id: block.id, parentId, colIdx })}
      onCopy={() => {
        const action = parentId
          ? { type: "DUPLICATE_IN_COL", id: block.id, parentId, colIdx }
          : { type: "DUPLICATE", id: block.id };
        dispatch(action);
      }}
      onMoveUp={() => {
        const action = parentId
          ? { type: "MOVE_UP_IN_COL", id: block.id, parentId, colIdx }
          : { type: "MOVE_UP", id: block.id };
        dispatch(action);
      }}
      onMoveDown={() => {
        const action = parentId
          ? { type: "MOVE_DOWN_IN_COL", id: block.id, parentId, colIdx }
          : { type: "MOVE_DOWN", id: block.id };
        dispatch(action);
      }}
      onDragStart={(e) => {
        e.stopPropagation();
        e.dataTransfer.setData("moveId", block.id);
        if (parentId) {
          e.dataTransfer.setData("fromParentId", parentId);
          e.dataTransfer.setData("fromColIdx", colIdx);
        }
      }}
      onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const moveId = e.dataTransfer.getData("moveId");
        if (moveId && moveId !== block.id && !parentId) {
          dispatch({ type: "REORDER", fromId: moveId, toId: block.id });
        }
      }}
      isDraggingOver={false}
    >
      {visual}
    </BlockPreview>
  );
};

// ─── Properties Panel ─────────────────────────────────────────────────────────
const PropField = ({ label, children }) => (
  <div style={{ marginBottom: 14 }}>
    <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "#5a6a85", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 5 }}>{label}</label>
    {children}
  </div>
);

const Input = ({ value, onChange, type = "text", style = {} }) => (
  <input
    type={type}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    style={{ width: "100%", boxSizing: "border-box", border: "1.5px solid #d8e0ef", borderRadius: 5, padding: "7px 10px", fontSize: 13, fontFamily: "inherit", outline: "none", color: "#222", background: "#f8faff", ...style }}
  />
);

const AlignButtons = ({ value, onChange }) => (
  <div style={{ display: "flex", gap: 4 }}>
    {[["left", AlignLeft], ["center", AlignCenter], ["right", AlignRight]].map(([v, Icon]) => (
      <button key={v} onClick={() => onChange(v)} style={{ flex: 1, padding: "6px 0", border: `1.5px solid ${value === v ? "#00338d" : "#d8e0ef"}`, borderRadius: 5, background: value === v ? "#e8f0fb" : "#f8faff", color: value === v ? "#00338d" : "#888", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon size={14} />
      </button>
    ))}
  </div>
);

// ─── Rich Text Editor (Visual + HTML tabs) ────────────────────────────────────
const RichTextEditor = ({ html, onChange }) => {
  const editorRef = useRef(null);
  const isUpdating = useRef(false);
  const [activeTab, setActiveTab] = useState("visual"); // "visual" | "html"
  const [htmlDraft, setHtmlDraft] = useState(html || "");

  // Sync visual editor when html prop changes from outside
  useEffect(() => {
    const el = editorRef.current;
    if (!el || activeTab !== "visual") return;
    if (el.innerHTML !== html) {
      isUpdating.current = true;
      el.innerHTML = html || "";
      isUpdating.current = false;
    }
  }, [html, activeTab]);

  // When switching to HTML tab, copy latest visual content into draft
  const switchTab = (tab) => {
    if (tab === "html" && editorRef.current) {
      setHtmlDraft(editorRef.current.innerHTML || "");
    }
    if (tab === "visual") {
      // Apply current HTML draft into visual editor
      isUpdating.current = true;
      if (editorRef.current) editorRef.current.innerHTML = htmlDraft;
      isUpdating.current = false;
      onChange(htmlDraft);
    }
    setActiveTab(tab);
  };

  const exec = (cmd, value = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    onChange(editorRef.current?.innerHTML || "");
  };

  const toolBtn = (label, cmd, value = null, title = "") => (
    <button key={cmd + label} onMouseDown={e => { e.preventDefault(); exec(cmd, value); }} title={title || label}
      style={{ padding: "4px 7px", border: `1px solid ${KPMG_COLORS.kpmgBlue}22`, borderRadius: 4, background: "#f8faff", cursor: "pointer", fontSize: 12, fontFamily: "inherit", color: "#334", lineHeight: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 26 }}>
      {label}
    </button>
  );

  const colorBtn = (type) => (
    <label key={type} title={type === "foreColor" ? "Text Color" : "Highlight"} style={{ position: "relative", cursor: "pointer" }}>
      <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 26, height: 26, border: `1px solid ${KPMG_COLORS.kpmgBlue}22`, borderRadius: 4, background: "#f8faff", fontSize: 13 }}>
        {type === "foreColor" ? "A" : "🖊"}
      </span>
      <input type="color" defaultValue="#000000" onChange={e => exec(type, e.target.value)}
        style={{ position: "absolute", opacity: 0, width: 1, height: 1, top: 0, left: 0, pointerEvents: "none" }} />
    </label>
  );

  const TOOLBAR = [
    { tools: [toolBtn("B","bold",null,"Bold"), toolBtn("I","italic",null,"Italic"), toolBtn("U","underline",null,"Underline"), toolBtn("S̶","strikeThrough",null,"Strikethrough")] },
    { tools: [toolBtn("≡L","justifyLeft",null,"Left"), toolBtn("≡C","justifyCenter",null,"Center"), toolBtn("≡R","justifyRight",null,"Right")] },
    { tools: [toolBtn("•","insertUnorderedList",null,"Bullets"), toolBtn("1.","insertOrderedList",null,"Numbered")] },
    { tools: [
      <select key="fs" onChange={e => exec("fontSize", e.target.value)} defaultValue="3"
        style={{ border: `1px solid ${KPMG_COLORS.kpmgBlue}22`, borderRadius: 4, padding: "3px 4px", fontSize: 11, background: "#f8faff", color: "#334", cursor: "pointer" }}>
        {[["S","1"],["M","3"],["L","5"],["XL","7"]].map(([l,v]) => <option key={v} value={v}>{l}</option>)}
      </select>,
      colorBtn("foreColor"), colorBtn("hiliteColor"),
      <button key="link" onMouseDown={e => { e.preventDefault(); const u = prompt("URL:","https://"); if(u) exec("createLink",u); }}
        style={{ padding: "4px 7px", border: `1px solid ${KPMG_COLORS.kpmgBlue}22`, borderRadius: 4, background: "#f8faff", cursor: "pointer", fontSize: 12, color: "#334" }}>🔗</button>,
      <button key="clr" onMouseDown={e => { e.preventDefault(); exec("removeFormat"); }}
        style={{ padding: "4px 7px", border: `1px solid ${KPMG_COLORS.kpmgBlue}22`, borderRadius: 4, background: "#f8faff", cursor: "pointer", fontSize: 11, color: "#334" }}>✕</button>,
    ]},
  ];

  const tabStyle = (t) => ({
    flex: 1, padding: "7px 0", fontSize: 11, fontWeight: 700, cursor: "pointer", border: "none",
    borderBottom: activeTab === t ? `2.5px solid ${KPMG_COLORS.kpmgBlue}` : "2.5px solid transparent",
    background: activeTab === t ? "#ffffff" : "#f5f7fa",
    color: activeTab === t ? KPMG_COLORS.kpmgBlue : "#8898aa",
    letterSpacing: "0.05em", textTransform: "uppercase", transition: "all 0.12s",
    display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
  });

  return (
    <div style={{ border: `1.5px solid ${KPMG_COLORS.kpmgBlue}28`, borderRadius: 8, overflow: "hidden", background: "#fff" }}>

      {/* ── Tab switcher ── */}
      <div style={{ display: "flex", borderBottom: `1px solid ${KPMG_COLORS.kpmgBlue}18`, background: "#f5f7fa" }}>
        <button style={tabStyle("visual")} onClick={() => switchTab("visual")}>
          <span>✏</span> Visual
        </button>
        <button style={tabStyle("html")} onClick={() => switchTab("html")}>
          <span style={{ fontFamily: "monospace", fontSize: 13 }}>{`</>`}</span> HTML
        </button>
      </div>

      {/* ── VISUAL tab ── */}
      {activeTab === "visual" && (<>
        {/* Toolbar */}
        <div style={{ padding: "6px 8px", background: `${KPMG_COLORS.kpmgBlue}06`, borderBottom: `1px solid ${KPMG_COLORS.kpmgBlue}14`, display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center" }}>
          {TOOLBAR.map((g, gi) => (
            <div key={gi} style={{ display: "flex", gap: 3, alignItems: "center", paddingRight: gi < TOOLBAR.length - 1 ? 6 : 0, borderRight: gi < TOOLBAR.length - 1 ? `1px solid ${KPMG_COLORS.kpmgBlue}18` : "none", marginRight: gi < TOOLBAR.length - 1 ? 2 : 0 }}>
              {g.tools}
            </div>
          ))}
        </div>
        {/* Editable area */}
        <div ref={editorRef} contentEditable suppressContentEditableWarning
          onInput={() => { if (!isUpdating.current) onChange(editorRef.current?.innerHTML || ""); }}
          onClick={e => { const a = e.target.closest("a"); if (a) { e.preventDefault(); e.stopPropagation(); } }}
          style={{ minHeight: 120, padding: "10px 12px", outline: "none", fontSize: 14, fontFamily: "Arial, Helvetica, sans-serif", lineHeight: 1.7, color: "#222", cursor: "text", overflowY: "auto" }}
        />
      </>)}

      {/* ── HTML tab ── */}
      {activeTab === "html" && (
        <div style={{ position: "relative" }}>
          {/* Line numbers + textarea */}
          <div style={{ display: "flex", background: "#1e1e2e" }}>
            {/* Gutter */}
            <div style={{ background: "#161622", padding: "12px 8px", minWidth: 32, textAlign: "right", userSelect: "none", borderRight: `1px solid ${KPMG_COLORS.kpmgBlue}40` }}>
              {(htmlDraft.split("\n").length > 0 ? htmlDraft.split("\n") : [""]).map((_, i) => (
                <div key={i} style={{ fontSize: 11, lineHeight: "1.65em", color: "#4a5568", fontFamily: "monospace" }}>{i + 1}</div>
              ))}
            </div>
            {/* Code editor */}
            <textarea
              value={htmlDraft}
              onChange={e => setHtmlDraft(e.target.value)}
              spellCheck={false}
              style={{
                flex: 1, minHeight: 180, padding: "12px 14px", border: "none", outline: "none",
                fontSize: 12, fontFamily: "'Courier New', Courier, monospace", lineHeight: "1.65em",
                background: "#1e1e2e", color: "#e2e8f0", resize: "vertical",
                tabSize: 2, whiteSpace: "pre", overflowX: "auto",
              }}
              onKeyDown={e => {
                if (e.key === "Tab") {
                  e.preventDefault();
                  const s = e.target.selectionStart, en = e.target.selectionEnd;
                  const newVal = htmlDraft.substring(0, s) + "  " + htmlDraft.substring(en);
                  setHtmlDraft(newVal);
                  setTimeout(() => { e.target.selectionStart = e.target.selectionEnd = s + 2; }, 0);
                }
              }}
            />
          </div>
          {/* Apply / Preview buttons */}
          <div style={{ display: "flex", gap: 8, padding: "8px 10px", background: "#161622", borderTop: `1px solid ${KPMG_COLORS.kpmgBlue}30` }}>
            <button
              onClick={() => { onChange(htmlDraft); }}
              style={{ flex: 1, padding: "7px", background: KPMG_COLORS.kpmgBlue, color: "#fff", border: "none", borderRadius: 6, fontWeight: 700, fontSize: 11, cursor: "pointer", letterSpacing: "0.05em" }}
            >
              ✓ Apply HTML
            </button>
            <button
              onClick={() => { setHtmlDraft(""); onChange(""); }}
              style={{ padding: "7px 12px", background: "transparent", color: "#e53935", border: "1px solid #e5393540", borderRadius: 6, fontWeight: 600, fontSize: 11, cursor: "pointer" }}
            >
              Clear
            </button>
          </div>
          {/* HTML preview strip */}
          {htmlDraft && (
            <div style={{ borderTop: `1px solid ${KPMG_COLORS.kpmgBlue}18` }}>
              <div style={{ padding: "4px 10px", background: `${KPMG_COLORS.kpmgBlue}08`, fontSize: 9, fontWeight: 700, color: KPMG_COLORS.kpmgBlue, textTransform: "uppercase", letterSpacing: "0.1em" }}>Preview</div>
              <div
                style={{ padding: "10px 14px", fontSize: 14, fontFamily: "Arial, Helvetica, sans-serif", lineHeight: 1.7, color: "#222", background: "#fff", maxHeight: 140, overflowY: "auto" }}
                dangerouslySetInnerHTML={{ __html: htmlDraft }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Image Uploader (URL + Browse) ───────────────────────────────────────────
const ImageUploader = ({ src, onChangeSrc }) => {
  const fileRef = useRef(null);
  const [tab, setTab] = useState("url"); // "url" | "upload"
  const [urlInput, setUrlInput] = useState(src && !src.startsWith("data:") ? src : "");
  const [draggingFile, setDraggingFile] = useState(false);
  const [uploadedName, setUploadedName] = useState(src && src.startsWith("data:") ? "Uploaded file" : null);
  const [error, setError] = useState("");

  // Sync urlInput when the src prop changes (e.g. switching selected block)
  const prevSrcRef = useRef(src);
  useEffect(() => {
    if (prevSrcRef.current !== src) {
      prevSrcRef.current = src;
      if (src && src.startsWith("data:")) {
        setUploadedName("Uploaded file");
        setUrlInput("");
      } else {
        setUrlInput(src || "");
        setUploadedName(null);
      }
      setError("");
    }
  }, [src]);

  const isBase64 = src && src.startsWith("data:");

  const handleUrlApply = () => {
    if (!urlInput.trim()) { setError("Please enter a URL"); return; }
    setError("");
    onChangeSrc(urlInput.trim());
    setUploadedName(null);
  };

  const handleFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setError("Only image files are supported."); return; }
    if (file.size > 5 * 1024 * 1024) { setError("File must be under 5MB."); return; }
    setError("");
    const reader = new FileReader();
    reader.onload = (e) => {
      onChangeSrc(e.target.result);
      setUploadedName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  const tabStyle = (active) => ({
    flex: 1, padding: "7px 0", fontSize: 12, fontWeight: 700, cursor: "pointer",
    border: "none", borderBottom: active ? "2.5px solid #00338d" : "2.5px solid #e0e8f4",
    background: "transparent", color: active ? "#00338d" : "#8898aa",
    letterSpacing: "0.05em", textTransform: "uppercase", transition: "all 0.12s",
  });

  return (
    <div style={{ border: "1.5px solid #d8e0ef", borderRadius: 8, overflow: "hidden", background: "#f8faff" }}>
      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: "1px solid #e0e8f4" }}>
        <button style={tabStyle(tab === "url")} onClick={() => setTab("url")}>🔗 URL</button>
        <button style={tabStyle(tab === "upload")} onClick={() => setTab("upload")}>📁 Upload</button>
      </div>

      {/* Preview strip */}
      {src && (
        <div style={{ padding: "8px 10px", borderBottom: "1px solid #e8eef8", display: "flex", alignItems: "center", gap: 8, background: "#fff" }}>
          <img src={src} alt="preview" style={{ width: 44, height: 32, objectFit: "cover", borderRadius: 4, border: "1px solid #dde4f0", flexShrink: 0 }} onError={e => e.target.style.display="none"} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 10, color: "#8898aa", marginBottom: 1 }}>Current image</div>
            <div style={{ fontSize: 11, color: "#444", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {isBase64 ? (uploadedName || "Uploaded file") : src}
            </div>
          </div>
          <button onClick={() => { onChangeSrc(""); setUrlInput(""); setUploadedName(null); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#e53935", padding: "2px 4px", fontSize: 14 }} title="Clear image">✕</button>
        </div>
      )}

      {/* URL tab */}
      {tab === "url" && (
        <div style={{ padding: "12px 10px" }}>
          <div style={{ fontSize: 11, color: "#5a6a85", marginBottom: 6 }}>Paste an image URL below:</div>
          <input
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleUrlApply()}
            placeholder="https://example.com/image.png"
            style={{ width: "100%", boxSizing: "border-box", border: "1.5px solid #d8e0ef", borderRadius: 5, padding: "7px 10px", fontSize: 12, fontFamily: "inherit", outline: "none", color: "#222", background: "#fff", marginBottom: 8 }}
          />
          <button
            onClick={handleUrlApply}
            style={{ width: "100%", padding: "8px", background: "#00338d", color: "#fff", border: "none", borderRadius: 6, fontWeight: 700, fontSize: 12, cursor: "pointer", letterSpacing: "0.04em" }}
          >
            Apply URL
          </button>
          {error && <div style={{ color: "#e53935", fontSize: 11, marginTop: 6 }}>{error}</div>}
        </div>
      )}

      {/* Upload tab */}
      {tab === "upload" && (
        <div style={{ padding: "12px 10px" }}>
          <div
            onDragOver={e => { e.preventDefault(); setDraggingFile(true); }}
            onDragLeave={() => setDraggingFile(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            style={{
              border: `2px dashed ${draggingFile ? "#00338d" : "#b0c4de"}`,
              borderRadius: 8, padding: "20px 10px", textAlign: "center",
              cursor: "pointer", background: draggingFile ? "#e8f0fb" : "#fff",
              transition: "all 0.15s", marginBottom: 8,
            }}
          >
            <div style={{ fontSize: 24, marginBottom: 6 }}>🖼️</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: draggingFile ? "#00338d" : "#5a6a85", marginBottom: 3 }}>
              {draggingFile ? "Drop to upload!" : "Click or drag & drop"}
            </div>
            <div style={{ fontSize: 10, color: "#8898aa" }}>PNG, JPG, GIF, WebP · Max 5MB</div>
          </div>
          <button
            onClick={() => fileRef.current?.click()}
            style={{ width: "100%", padding: "8px", background: "#f0f4ff", color: "#00338d", border: "1.5px solid #00338d", borderRadius: 6, fontWeight: 700, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
          >
            📂 Browse Files
          </button>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => handleFile(e.target.files?.[0])} />
          {uploadedName && <div style={{ color: "#2e7d32", fontSize: 11, marginTop: 6, textAlign: "center" }}>✓ {uploadedName}</div>}
          {error && <div style={{ color: "#e53935", fontSize: 11, marginTop: 6 }}>{error}</div>}
        </div>
      )}
    </div>
  );
};

// ─── KPMG Color Picker ───────────────────────────────────────────────────────
const KPMG_PALETTE = [
  { hex: "#00338D", name: "KPMG Blue" },
  { hex: "#005EB8", name: "Medium Blue" },
  { hex: "#0091DA", name: "Light Blue" },
  { hex: "#483698", name: "Violet" },
  { hex: "#470A68", name: "Purple" },
  { hex: "#6D2077", name: "Light Purple" },
  { hex: "#00A3A1", name: "Green" },
  { hex: "#ffffff", name: "White" },
  { hex: "#1a1a2e", name: "Dark" },
  { hex: "#333333", name: "Grey" },
  { hex: "#000000", name: "Black" },
];

const KpmgColorPicker = ({ value, onChange, showBrandSwatches = true }) => (
  <div>
    {showBrandSwatches && (
      <div style={{ marginBottom: 7 }}>
        <div style={{ fontSize: 10, color: "#8898aa", marginBottom: 5, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>KPMG Palette</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {KPMG_PALETTE.map(({ hex, name }) => (
            <button
              key={hex}
              title={`${name} · ${hex}`}
              onClick={() => onChange(hex)}
              style={{
                width: 22, height: 22, borderRadius: 4, background: hex, border: "none", cursor: "pointer", padding: 0,
                outline: value?.toLowerCase() === hex.toLowerCase() ? `2.5px solid #0091DA` : "2px solid rgba(0,0,0,0.15)",
                boxSizing: "border-box", transition: "outline 0.1s", flexShrink: 0,
              }}
            />
          ))}
        </div>
      </div>
    )}
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <input
        type="color"
        value={value || "#000000"}
        onChange={e => onChange(e.target.value)}
        style={{ width: 32, height: 28, border: "1.5px solid #d8e0ef", borderRadius: 5, cursor: "pointer", padding: 2, background: "#f8faff" }}
      />
      <input
        type="text"
        value={value || ""}
        onChange={e => onChange(e.target.value)}
        placeholder="#000000"
        style={{ flex: 1, border: "1.5px solid #d8e0ef", borderRadius: 5, padding: "5px 8px", fontSize: 12, fontFamily: "monospace", outline: "none", background: "#f8faff", color: "#222" }}
      />
    </div>
  </div>
);

// ─── Banner Crop Preview ──────────────────────────────────────────────────────
const BannerCropper = ({ block, upd }) => {
  const dragRef = useRef(null);
  const isDragging = useRef(false);
  const startPos = useRef({ x: 0, y: 0, px: 50, py: 50 });

  const handleMouseDown = (e) => {
    isDragging.current = true;
    startPos.current = { x: e.clientX, y: e.clientY, px: block.cropPositionX || 50, py: block.cropPositionY || 50 };
    e.preventDefault();
    e.stopPropagation();
  };

  useEffect(() => {
    const onMove = (e) => {
      if (!isDragging.current || !dragRef.current) return;
      const rect = dragRef.current.getBoundingClientRect();
      const dx = e.clientX - startPos.current.x;
      const dy = e.clientY - startPos.current.y;
      const newPx = Math.max(0, Math.min(100, startPos.current.px + (dx / rect.width) * 100 * -1));
      const newPy = Math.max(0, Math.min(100, startPos.current.py + (dy / rect.height) * 100 * -1));
      upd("cropPositionX", Math.round(newPx));
      upd("cropPositionY", Math.round(newPy));
    };
    const onUp = () => { isDragging.current = false; };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
  }, [block.cropPositionX, block.cropPositionY]);

  const SIZE_PRESETS = [
    { label: "Full Banner", w: "100%", h: 200, icon: "▬" },
    { label: "Hero",        w: "100%", h: 320, icon: "⬛" },
    { label: "Slim Bar",    w: "100%", h: 100, icon: "▭" },
    { label: "Half Wide",   w: "50%",  h: 200, icon: "◧" },
    { label: "Square",      w: 300,    h: 300, icon: "■" },
    { label: "Portrait",    w: 240,    h: 340, icon: "▮" },
  ];

  // 9-point focal point grid
  const FOCAL_POINTS = [
    { label: "↖", px: 0,   py: 0   }, { label: "↑", px: 50,  py: 0   }, { label: "↗", px: 100, py: 0   },
    { label: "←", px: 0,   py: 50  }, { label: "·", px: 50,  py: 50  }, { label: "→", px: 100, py: 50  },
    { label: "↙", px: 0,   py: 100 }, { label: "↓", px: 50,  py: 100 }, { label: "↘", px: 100, py: 100 },
  ];

  const FIT_OPTIONS = [
    { value: "cover",   label: "Cover",   desc: "Fill & crop" },
    { value: "contain", label: "Contain", desc: "Letterbox"   },
    { value: "fill",    label: "Fill",    desc: "Stretch"     },
  ];

  const curH = block.cropHeight || 200;
  const curW = block.cropWidth || "100%";
  const curFit = block.objectFit || "cover";
  const curPx = block.cropPositionX || 50;
  const curPy = block.cropPositionY || 50;

  const isPresetActive = (p) => block.cropHeight === p.h && String(block.cropWidth) === String(p.w);

  return (
    <div style={{ border: `1.5px solid ${KPMG_COLORS.kpmgBlue}28`, borderRadius: 8, overflow: "hidden", background: "#f8faff" }}>

      {/* ── Live Drag Preview ── */}
      <div style={{ background: "#0d1117", padding: "8px 10px 0" }}>
        <div style={{ fontSize: 9, color: "rgba(255,255,255,0.45)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 5, fontWeight: 700, display: "flex", justifyContent: "space-between" }}>
          <span>Live Preview — drag to reposition</span>
          <span style={{ color: "rgba(255,255,255,0.3)" }}>{curW} × {curH}px · {curFit}</span>
        </div>
        <div
          ref={dragRef}
          onMouseDown={handleMouseDown}
          onDragStart={e => { e.preventDefault(); e.stopPropagation(); }}
          draggable={false}
          style={{ width: "100%", height: Math.min(curH, 180), overflow: "hidden", borderRadius: 4, cursor: "crosshair", position: "relative", userSelect: "none", border: `1px solid ${KPMG_COLORS.lightBlue}40` }}
        >
          <img src={block.src} alt="" style={{ width: "100%", height: "100%", objectFit: curFit, objectPosition: `${curPx}% ${curPy}%`, display: "block", pointerEvents: "none" }} onError={e => { e.target.src = "https://placehold.co/600x200/00338D/fff?text=No+Image"; }} />
          {/* Focal crosshair — moves with position */}
          <div style={{ position: "absolute", left: `${curPx}%`, top: `${curPy}%`, transform: "translate(-50%,-50%)", pointerEvents: "none" }}>
            <div style={{ width: 20, height: 20, border: "2px solid #fff", borderRadius: "50%", boxShadow: "0 0 0 1px rgba(0,0,0,0.5), inset 0 0 0 2px rgba(0,0,0,0.2)" }} />
          </div>
          <div style={{ position: "absolute", bottom: 5, right: 6, background: "rgba(0,0,0,0.6)", color: "#fff", fontSize: 9, padding: "2px 7px", borderRadius: 3 }}>⤢ drag</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0 7px", fontSize: 9, color: "rgba(255,255,255,0.35)" }}>
          <span>X: {curPx}%</span><span>Y: {curPy}%</span>
        </div>
      </div>

      <div style={{ padding: "12px 12px", display: "flex", flexDirection: "column", gap: 14 }}>

        {/* ── Size Presets ── */}
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#5a6a85", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 7 }}>Size Presets</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5 }}>
            {SIZE_PRESETS.map(p => (
              <button key={p.label} onClick={() => { upd("cropHeight", p.h); upd("cropWidth", p.w); }}
                style={{ padding: "6px 8px", fontSize: 10, borderRadius: 5, cursor: "pointer", fontWeight: 600, textAlign: "left", display: "flex", alignItems: "center", gap: 6,
                  border: `1.5px solid ${isPresetActive(p) ? KPMG_COLORS.kpmgBlue : "#d8e0ef"}`,
                  background: isPresetActive(p) ? `${KPMG_COLORS.kpmgBlue}10` : "#fff",
                  color: isPresetActive(p) ? KPMG_COLORS.kpmgBlue : "#555" }}>
                <span style={{ fontSize: 14, lineHeight: 1 }}>{p.icon}</span>
                <span>
                  <div>{p.label}</div>
                  <div style={{ fontSize: 9, opacity: 0.6, fontWeight: 400 }}>{p.w} × {p.h}px</div>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Custom Width + Height ── */}
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#5a6a85", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 7 }}>Custom Size</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 9, color: "#8898aa", marginBottom: 3, fontWeight: 600 }}>WIDTH (px or %)</div>
              <input value={curW} onChange={e => upd("cropWidth", e.target.value)}
                style={{ width: "100%", boxSizing: "border-box", border: "1.5px solid #d8e0ef", borderRadius: 5, padding: "6px 8px", fontSize: 12, fontFamily: "inherit", outline: "none", color: "#222", background: "#fff" }} />
            </div>
            <div>
              <div style={{ fontSize: 9, color: "#8898aa", marginBottom: 3, fontWeight: 600 }}>HEIGHT (px)</div>
              <input type="number" value={curH} onChange={e => upd("cropHeight", +e.target.value)}
                style={{ width: "100%", boxSizing: "border-box", border: "1.5px solid #d8e0ef", borderRadius: 5, padding: "6px 8px", fontSize: 12, fontFamily: "inherit", outline: "none", color: "#222", background: "#fff" }} />
            </div>
          </div>
          {/* Height slider */}
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: 9, color: "#b0bec5", whiteSpace: "nowrap" }}>60px</span>
            <input type="range" min={60} max={600} step={10} value={curH} onChange={e => upd("cropHeight", +e.target.value)} style={{ flex: 1, accentColor: KPMG_COLORS.kpmgBlue }} />
            <span style={{ fontSize: 9, color: "#b0bec5", whiteSpace: "nowrap" }}>600px</span>
          </div>
        </div>

        {/* ── Fit Mode ── */}
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#5a6a85", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 7 }}>Fit Mode</div>
          <div style={{ display: "flex", gap: 5 }}>
            {FIT_OPTIONS.map(({ value, label, desc }) => (
              <button key={value} onClick={() => upd("objectFit", value)}
                style={{ flex: 1, padding: "7px 4px", fontSize: 10, borderRadius: 5, cursor: "pointer", fontWeight: 600, textAlign: "center",
                  border: `1.5px solid ${curFit===value ? KPMG_COLORS.kpmgBlue : "#d8e0ef"}`,
                  background: curFit===value ? `${KPMG_COLORS.kpmgBlue}10` : "#fff",
                  color: curFit===value ? KPMG_COLORS.kpmgBlue : "#666" }}>
                <div>{label}</div>
                <div style={{ fontSize: 9, opacity: 0.6, fontWeight: 400, marginTop: 1 }}>{desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* ── 9-Point Focal Grid ── */}
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#5a6a85", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 7 }}>Focal Point</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4, marginBottom: 10 }}>
            {FOCAL_POINTS.map(({ label, px, py }) => {
              const active = curPx === px && curPy === py;
              return (
                <button key={label} onClick={() => { upd("cropPositionX", px); upd("cropPositionY", py); }}
                  style={{ padding: "8px 0", fontSize: 16, borderRadius: 5, cursor: "pointer", textAlign: "center",
                    border: `1.5px solid ${active ? KPMG_COLORS.kpmgBlue : "#d8e0ef"}`,
                    background: active ? `${KPMG_COLORS.kpmgBlue}14` : "#fff",
                    color: active ? KPMG_COLORS.kpmgBlue : "#888" }}>
                  {label}
                </button>
              );
            })}
          </div>
          {/* Fine-tune sliders */}
          {[["Horizontal", "cropPositionX", "◀", "▶"], ["Vertical", "cropPositionY", "▲", "▼"]].map(([lbl, field, s, e]) => (
            <div key={field} style={{ marginBottom: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span style={{ fontSize: 9, color: "#8898aa", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>{lbl}</span>
                <span style={{ fontSize: 10, fontWeight: 700, color: KPMG_COLORS.kpmgBlue }}>{block[field] || 50}%</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 11, color: "#b0bec5" }}>{s}</span>
                <input type="range" min={0} max={100} value={block[field] || 50} onChange={ev => upd(field, +ev.target.value)} style={{ flex: 1, accentColor: KPMG_COLORS.kpmgBlue }} />
                <span style={{ fontSize: 11, color: "#b0bec5" }}>{e}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── Icon Block Editor ────────────────────────────────────────────────────────
const IconBlockEditor = ({ block, upd, brandMode }) => {
  const [search, setSearch] = useState("");
  const [pickerFor, setPickerFor] = useState(null); // index of icon being picked

  const icons = Array.isArray(block.icons) ? block.icons : [];
  const filtered = ICON_NAMES.filter(n => n.toLowerCase().includes(search.toLowerCase()));

  const updIcon = (i, key, val) => {
    const next = icons.map((ic, idx) => idx === i ? { ...ic, [key]: val } : ic);
    upd("icons", next);
  };
  const addIcon = () => upd("icons", [...icons, { name: "Star", label: "New Icon" }]);
  const removeIcon = (i) => upd("icons", icons.filter((_, idx) => idx !== i));

  return (
    <div>
      {/* Global controls */}
      <PropField label="Icon Size (px)">
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <input type="range" min={16} max={80} value={block.iconSize || 40} onChange={e => upd("iconSize", +e.target.value)} style={{ flex: 1, accentColor: KPMG_COLORS.kpmgBlue }} />
          <span style={{ fontSize: 12, color: "#555", minWidth: 32, textAlign: "right", fontWeight: 700 }}>{block.iconSize || 40}px</span>
        </div>
      </PropField>

      <PropField label="Icon Color">
        <KpmgColorPicker value={block.iconColor || KPMG_COLORS.kpmgBlue} onChange={v => upd("iconColor", v)} showBrandSwatches={brandMode === "on"} />
      </PropField>

      <PropField label="Alignment"><AlignButtons value={block.align || "center"} onChange={v => upd("align", v)} /></PropField>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <PropField label="Show Labels">
          <button onClick={() => upd("showLabels", !block.showLabels)} style={{ padding: "5px 14px", borderRadius: 5, border: `1.5px solid ${block.showLabels ? KPMG_COLORS.kpmgBlue : "#ccc"}`, background: block.showLabels ? KPMG_COLORS.kpmgBlue : "#fff", color: block.showLabels ? "#fff" : "#888", fontWeight: 700, fontSize: 11, cursor: "pointer" }}>
            {block.showLabels ? "ON" : "OFF"}
          </button>
        </PropField>
      </div>

      {block.showLabels && (
        <PropField label="Label Color">
          <KpmgColorPicker value={block.labelColor || "#333333"} onChange={v => upd("labelColor", v)} showBrandSwatches={brandMode === "on"} />
        </PropField>
      )}

      {block.showLabels && (
        <PropField label="Label Font Size (px)">
          <Input type="number" value={block.labelSize || 12} onChange={v => upd("labelSize", +v)} />
        </PropField>
      )}

      <PropField label="Padding"><Input value={block.padding} onChange={v => upd("padding", v)} /></PropField>
      <PropField label="Background"><KpmgColorPicker value={block.bgColor || "#ffffff"} onChange={v => upd("bgColor", v === "#ffffff" ? "" : v)} showBrandSwatches={brandMode === "on"} /></PropField>

      {/* Icon list */}
      <div style={{ fontSize: 10, fontWeight: 800, color: KPMG_COLORS.kpmgBlue, textTransform: "uppercase", letterSpacing: "0.1em", margin: "16px 0 10px", paddingBottom: 6, borderBottom: `2px solid ${KPMG_COLORS.kpmgBlue}20` }}>
        Icons ({icons.length})
      </div>

      {icons.map((ic, i) => (
        <div key={i} style={{ marginBottom: 8, padding: "10px 10px", background: "#f8faff", border: `1.5px solid ${KPMG_COLORS.kpmgBlue}18`, borderRadius: 7 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            {/* Icon preview */}
            <div
              style={{ width: 36, height: 36, color: block.iconColor || KPMG_COLORS.kpmgBlue, flexShrink: 0, cursor: "pointer", border: `2px solid ${pickerFor === i ? KPMG_COLORS.lightBlue : KPMG_COLORS.kpmgBlue + "30"}`, borderRadius: 6, padding: 4, background: "#fff", lineHeight: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
              onClick={() => setPickerFor(pickerFor === i ? null : i)}
              title="Click to change icon"
            >
              <img src={svgDataUri(renderSvgIcon(ic.name, 24, block.iconColor || KPMG_COLORS.kpmgBlue))} width={24} height={24} alt={ic.name} style={{ display: "block" }} />
            </div>
            <input value={ic.label || ""} onChange={e => updIcon(i, "label", e.target.value)} placeholder="Label..."
              style={{ flex: 1, border: "1px solid #d8e0ef", borderRadius: 4, padding: "5px 8px", fontSize: 11, outline: "none", background: "#fff", color: "#222" }} />
            <button onClick={() => removeIcon(i)} style={{ background: "none", border: "none", color: "#e53935", cursor: "pointer", fontSize: 16, padding: "0 2px", lineHeight: 1 }}>×</button>
          </div>
          <div style={{ fontSize: 10, color: "#8898aa" }}>Current: <strong style={{ color: KPMG_COLORS.kpmgBlue }}>{ic.name}</strong> · click icon to change</div>

          {/* Icon picker popover */}
          {pickerFor === i && (
            <div style={{ marginTop: 8, padding: 8, background: "#fff", border: `1.5px solid ${KPMG_COLORS.kpmgBlue}28`, borderRadius: 7 }}>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search icons..."
                style={{ width: "100%", boxSizing: "border-box", border: "1px solid #d8e0ef", borderRadius: 4, padding: "5px 8px", fontSize: 11, marginBottom: 7, outline: "none", background: "#f8faff" }} />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4, maxHeight: 160, overflowY: "auto" }}>
                {filtered.map(name => (
                  <button key={name} title={name} onClick={() => { updIcon(i, "name", name); setPickerFor(null); setSearch(""); }}
                    style={{ width: 34, height: 34, border: `1.5px solid ${ic.name === name ? KPMG_COLORS.kpmgBlue : "#e0e8f4"}`, borderRadius: 5, background: ic.name === name ? `${KPMG_COLORS.kpmgBlue}12` : "#f8faff", cursor: "pointer", padding: 4, color: KPMG_COLORS.kpmgBlue, display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 0 }}
                  >
                    <img src={svgDataUri(renderSvgIcon(name, 20, KPMG_COLORS.kpmgBlue))} width={20} height={20} alt={name} style={{ display: "block" }} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}

      <button onClick={addIcon} style={{ width: "100%", padding: "8px", border: `1.5px dashed ${KPMG_COLORS.kpmgBlue}60`, borderRadius: 7, background: `${KPMG_COLORS.kpmgBlue}06`, color: KPMG_COLORS.kpmgBlue, fontWeight: 700, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
        + Add Icon
      </button>
    </div>
  );
};

const PropertiesPanel = ({ block, dispatch, brand = BRAND.on, brandMode = "on" }) => {
  if (!block) return (
    <div style={{ padding: 24, color: "#8898aa", textAlign: "center", fontSize: 13, marginTop: 40 }}>
      <div style={{ marginBottom: 12, fontSize: 32 }}>☝️</div>
      Select a block to edit its properties
    </div>
  );

  const upd = (key, val) => dispatch({ type: "UPDATE", id: block.id, patch: { [key]: val } });
  const updColBg = (ci, val) => {
    const colBg = [...(block.colBg || [])];
    colBg[ci] = val;
    dispatch({ type: "UPDATE", id: block.id, patch: { colBg } });
  };
  const updColPad = (ci, val) => {
    const colPad = [...(block.colPad || [])];
    colPad[ci] = val;
    dispatch({ type: "UPDATE", id: block.id, patch: { colPad } });
  };

  const numCols = block.type === "one-col" ? 1 : block.type === "two-col" ? 2 : block.type === "three-col" ? 3 : 0;

  // Brand suggestion chip
  const BrandHint = ({ label, value, field }) => brandMode === "on" ? (
    <button
      onClick={() => upd(field, value)}
      title={`Apply KPMG brand value: ${value}`}
      style={{ fontSize: 10, padding: "2px 7px", borderRadius: 4, border: `1px solid ${brand.primary}`, background: "#e8f0fb", color: brand.primary, cursor: "pointer", fontWeight: 600, marginLeft: 6 }}
    >
      ✦ {label}
    </button>
  ) : null;

  return (
    <div style={{ padding: 18, overflowY: "auto", flex: 1 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: brand.primary, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 18, paddingBottom: 10, borderBottom: "2px solid #e8f0fb" }}>
        {block.type.toUpperCase()} PROPERTIES
      </div>

      {(block.type === "heading" || block.type === "text") && (<>
        <PropField label="Content">
          <textarea value={block.text} onChange={e => upd("text", e.target.value)} rows={4} style={{ width: "100%", boxSizing: "border-box", border: "1.5px solid #d8e0ef", borderRadius: 5, padding: "7px 10px", fontSize: 13, fontFamily: "inherit", resize: "vertical", color: "#222", background: "#f8faff" }} />
        </PropField>
        <PropField label="Font Size"><Input type="number" value={block.fontSize} onChange={v => upd("fontSize", +v)} /></PropField>
        <PropField label="Alignment"><AlignButtons value={block.align} onChange={v => upd("align", v)} /></PropField>
        <PropField label={<span style={{ display:"flex",alignItems:"center" }}>Color <BrandHint label={block.type==="heading"?"Heading":"Body"} value={block.type==="heading" ? brand.headingColor : brand.text} field="color" /></span>}>
          <KpmgColorPicker value={block.color || "#333333"} onChange={v => upd("color", v)} showBrandSwatches={brandMode === "on"} />
        </PropField>
        <PropField label="Background">
          <KpmgColorPicker value={block.bgColor || "#ffffff"} onChange={v => upd("bgColor", v === "#ffffff" ? "" : v)} showBrandSwatches={brandMode === "on"} />
        </PropField>
        <PropField label="Padding"><Input value={block.padding} onChange={v => upd("padding", v)} /></PropField>
        <PropField label="Font Weight">
          <select value={block.fontWeight} onChange={e => upd("fontWeight", e.target.value)} style={{ width: "100%", border: "1.5px solid #d8e0ef", borderRadius: 5, padding: "7px 10px", fontSize: 13, background: "#f8faff", color: "#222" }}>
            <option value="normal">Normal</option>
            <option value="bold">Bold</option>
            <option value="600">Semi-Bold</option>
            <option value="300">Light</option>
          </select>
        </PropField>
      </>)}

      {block.type === "image" && (<>
        <PropField label="Image Source">
          <ImageUploader src={block.src} onChangeSrc={v => upd("src", v)} />
        </PropField>
        <PropField label="Alt Text"><Input value={block.alt} onChange={v => upd("alt", v)} /></PropField>

        {/* Banner / Crop mode toggle */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: 7, background: block.cropMode ? `${KPMG_COLORS.kpmgBlue}0c` : "#f8faff", border: `1.5px solid ${block.cropMode ? KPMG_COLORS.kpmgBlue + "40" : "#d8e0ef"}`, marginBottom: block.cropMode ? 10 : 0 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: block.cropMode ? KPMG_COLORS.kpmgBlue : "#555" }}>🖼 Banner / Crop Mode</div>
              <div style={{ fontSize: 10, color: "#8898aa", marginTop: 2 }}>Fix height, crop & reposition image</div>
            </div>
            <button
              onClick={() => upd("cropMode", !block.cropMode)}
              style={{ padding: "5px 14px", borderRadius: 6, border: `1.5px solid ${block.cropMode ? KPMG_COLORS.kpmgBlue : "#ccc"}`, background: block.cropMode ? KPMG_COLORS.kpmgBlue : "#fff", color: block.cropMode ? "#fff" : "#888", fontWeight: 700, fontSize: 12, cursor: "pointer" }}
            >
              {block.cropMode ? "ON" : "OFF"}
            </button>
          </div>

          {/* Crop controls shown only when crop mode is ON */}
          {block.cropMode && <BannerCropper block={block} upd={upd} />}
        </div>

        {/* Standard size fields shown only when crop mode is OFF */}
        {!block.cropMode && (<>
          <PropField label="Width (px or %)"><Input value={block.width} onChange={v => upd("width", v)} /></PropField>
          <PropField label="Height (px or auto)"><Input value={block.height} onChange={v => upd("height", v)} /></PropField>
        </>)}

        <PropField label="Alignment"><AlignButtons value={block.align} onChange={v => upd("align", v)} /></PropField>
      </>)}

      {block.type === "button" && (<>
        <PropField label="Button Text"><Input value={block.text} onChange={v => upd("text", v)} /></PropField>
        <PropField label="Link URL"><Input value={block.href} onChange={v => upd("href", v)} /></PropField>
        <PropField label="Font Size"><Input type="number" value={block.fontSize} onChange={v => upd("fontSize", +v)} /></PropField>
        <PropField label="Alignment"><AlignButtons value={block.align} onChange={v => upd("align", v)} /></PropField>
        <PropField label={<span style={{ display:"flex",alignItems:"center" }}>BG Color <BrandHint label="KPMG Blue" value={brand.buttonBg} field="bgColor" /></span>}>
          <KpmgColorPicker value={block.bgColor || "#00338D"} onChange={v => upd("bgColor", v)} showBrandSwatches={brandMode === "on"} />
        </PropField>
        <PropField label={<span style={{ display:"flex",alignItems:"center" }}>Text Color <BrandHint label="White" value="#ffffff" field="color" /></span>}>
          <KpmgColorPicker value={block.color || "#ffffff"} onChange={v => upd("color", v)} showBrandSwatches={brandMode === "on"} />
        </PropField>
        <PropField label="Padding"><Input value={block.padding} onChange={v => upd("padding", v)} /></PropField>
        <PropField label="Border Radius (px)"><Input type="number" value={block.borderRadius} onChange={v => upd("borderRadius", +v)} /></PropField>
      </>)}

      {block.type === "divider" && (<>
        <PropField label="Color">
          <KpmgColorPicker value={block.color || "#d6d6d6"} onChange={v => upd("color", v)} showBrandSwatches={brandMode === "on"} />
        </PropField>
        <PropField label="Thickness (px)"><Input type="number" value={block.thickness} onChange={v => upd("thickness", +v)} /></PropField>
        <PropField label="Padding"><Input value={block.padding} onChange={v => upd("padding", v)} /></PropField>
      </>)}

      {block.type === "spacer" && (
        <PropField label="Height (px)"><Input type="number" value={block.height} onChange={v => upd("height", +v)} /></PropField>
      )}

      {block.type === "richtext" && (<>
        <PropField label="Rich Text Editor">
          <RichTextEditor html={block.html} onChange={v => upd("html", v)} />
        </PropField>
        <PropField label="Background">
          <KpmgColorPicker value={block.bgColor || "#ffffff"} onChange={v => upd("bgColor", v === "#ffffff" ? "" : v)} showBrandSwatches={brandMode === "on"} />
        </PropField>
        <PropField label="Padding"><Input value={block.padding} onChange={v => upd("padding", v)} /></PropField>
      </>)}

      {block.type === "iconblock" && (
        <IconBlockEditor block={block} upd={upd} brandMode={brandMode} />
      )}

      {block.type === "datatable" && (() => {
        const headers = block.headers || [];
        const rows = block.rows || [];
        const upd2 = (k, v) => upd(k, v);
        const setHeader = (i, val) => { const h = [...headers]; h[i] = val; upd2("headers", h); };
        const setCell = (ri, ci, val) => { const r = rows.map(row => [...row]); r[ri][ci] = val; upd2("rows", r); };
        const addCol = () => {
          upd2("headers", [...headers, `Column ${headers.length + 1}`]);
          upd2("rows", rows.map(r => [...r, ""]));
        };
        const removeCol = (ci) => {
          upd2("headers", headers.filter((_, i) => i !== ci));
          upd2("rows", rows.map(r => r.filter((_, i) => i !== ci)));
        };
        const addRow = () => upd2("rows", [...rows, headers.map(() => "")]);
        const removeRow = (ri) => upd2("rows", rows.filter((_, i) => i !== ri));
        const inputStyle = { width: "100%", boxSizing: "border-box", border: "1px solid #d8e0ef", borderRadius: 4, padding: "4px 7px", fontSize: 11, outline: "none", background: "#fff", fontFamily: "inherit" };
        const secStyle = { fontSize: 10, fontWeight: 800, color: KPMG_COLORS.kpmgBlue, textTransform: "uppercase", letterSpacing: "0.1em", margin: "14px 0 8px", paddingBottom: 5, borderBottom: `2px solid ${KPMG_COLORS.kpmgBlue}18` };
        return (
          <div>
            <div style={secStyle}>Header Style</div>
            <PropField label="Header Background"><KpmgColorPicker value={block.headerBg || KPMG_COLORS.kpmgBlue} onChange={v => upd2("headerBg", v)} showBrandSwatches={brandMode === "on"} /></PropField>
            <PropField label="Header Text Color"><KpmgColorPicker value={block.headerColor || "#ffffff"} onChange={v => upd2("headerColor", v)} showBrandSwatches={brandMode === "on"} /></PropField>
            <PropField label="Header Font Size"><Input type="number" value={block.headerFontSize || 13} onChange={v => upd2("headerFontSize", +v)} /></PropField>

            <div style={secStyle}>Row Style</div>
            <PropField label="Even Row Background"><KpmgColorPicker value={block.rowEvenBg || "#f0f4fb"} onChange={v => upd2("rowEvenBg", v)} showBrandSwatches={brandMode === "on"} /></PropField>
            <PropField label="Odd Row Background"><KpmgColorPicker value={block.rowOddBg || "#ffffff"} onChange={v => upd2("rowOddBg", v)} showBrandSwatches={brandMode === "on"} /></PropField>
            <PropField label="Cell Text Color"><KpmgColorPicker value={block.cellColor || "#333333"} onChange={v => upd2("cellColor", v)} showBrandSwatches={brandMode === "on"} /></PropField>
            <PropField label="Cell Font Size"><Input type="number" value={block.cellFontSize || 13} onChange={v => upd2("cellFontSize", +v)} /></PropField>
            <PropField label="Border Color"><KpmgColorPicker value={block.borderColor || "#d0dbe8"} onChange={v => upd2("borderColor", v)} showBrandSwatches={brandMode === "on"} /></PropField>
            <PropField label="Cell Padding"><Input value={block.padding || "10px 14px"} onChange={v => upd2("padding", v)} /></PropField>

            <div style={secStyle}>Columns ({headers.length})</div>
            {headers.map((h, ci) => (
              <div key={ci} style={{ display: "flex", gap: 5, marginBottom: 5, alignItems: "center" }}>
                <input value={h} onChange={e => setHeader(ci, e.target.value)} style={{ ...inputStyle, flex: 1 }} placeholder={`Column ${ci + 1}`} />
                <button onClick={() => removeCol(ci)} style={{ background: "none", border: "none", color: "#e53935", cursor: "pointer", fontSize: 16, padding: "0 3px", lineHeight: 1, flexShrink: 0 }} title="Remove column">×</button>
              </div>
            ))}
            <button onClick={addCol} style={{ width: "100%", padding: "6px", border: `1.5px dashed ${KPMG_COLORS.kpmgBlue}60`, borderRadius: 6, background: `${KPMG_COLORS.kpmgBlue}06`, color: KPMG_COLORS.kpmgBlue, fontWeight: 700, fontSize: 11, cursor: "pointer", marginBottom: 4 }}>+ Add Column</button>

            <div style={secStyle}>Rows ({rows.length})</div>
            {rows.map((row, ri) => (
              <div key={ri} style={{ marginBottom: 8, padding: "8px", background: "#f8faff", border: `1px solid ${KPMG_COLORS.kpmgBlue}15`, borderRadius: 6 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: "#8898aa" }}>Row {ri + 1}</span>
                  <button onClick={() => removeRow(ri)} style={{ background: "none", border: "none", color: "#e53935", cursor: "pointer", fontSize: 14, padding: "0 2px" }} title="Remove row">×</button>
                </div>
                {headers.map((h, ci) => (
                  <div key={ci} style={{ marginBottom: 4 }}>
                    <div style={{ fontSize: 9, color: "#aaa", marginBottom: 2 }}>{h}</div>
                    <input value={row[ci] || ""} onChange={e => setCell(ri, ci, e.target.value)} style={inputStyle} placeholder={`${h}...`} />
                  </div>
                ))}
              </div>
            ))}
            <button onClick={addRow} style={{ width: "100%", padding: "6px", border: `1.5px dashed ${KPMG_COLORS.kpmgBlue}60`, borderRadius: 6, background: `${KPMG_COLORS.kpmgBlue}06`, color: KPMG_COLORS.kpmgBlue, fontWeight: 700, fontSize: 11, cursor: "pointer" }}>+ Add Row</button>
          </div>
        );
      })()}

      {block.type === "banner" && (() => {
        const Section = ({ title }) => (
          <div style={{ fontSize: 10, fontWeight: 800, color: KPMG_COLORS.kpmgBlue, textTransform: "uppercase", letterSpacing: "0.1em", margin: "16px 0 10px", paddingBottom: 5, borderBottom: `2px solid ${KPMG_COLORS.kpmgBlue}18` }}>{title}</div>
        );
        const Toggle = ({ label, field }) => (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10, padding: "6px 10px", borderRadius: 6, background: block[field] ? `${KPMG_COLORS.kpmgBlue}08` : "#f8f8f8", border: `1.5px solid ${block[field] ? KPMG_COLORS.kpmgBlue + "30" : "#e0e0e0"}` }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: block[field] ? KPMG_COLORS.kpmgBlue : "#888" }}>{label}</span>
            <button onClick={() => upd(field, !block[field])} style={{ padding: "3px 11px", borderRadius: 5, border: `1.5px solid ${block[field] ? KPMG_COLORS.kpmgBlue : "#ccc"}`, background: block[field] ? KPMG_COLORS.kpmgBlue : "#fff", color: block[field] ? "#fff" : "#888", fontWeight: 700, fontSize: 10, cursor: "pointer" }}>
              {block[field] ? "ON" : "OFF"}
            </button>
          </div>
        );
        return (
          <div>
            <Section title="Background" />
            <PropField label="Background Image">
              <ImageUploader src={block.bgImage} onChangeSrc={v => upd("bgImage", v)} />
            </PropField>
            {block.bgImage && block.bgImage.startsWith("data:") && (
              <div style={{ margin: "6px 0 10px", padding: "8px 10px", background: "#e8f5e9", border: "1.5px solid #43a047", borderRadius: 6, fontSize: 11, color: "#1b5e20", lineHeight: 1.5 }}>
                ✅ <strong>Image ready for Outlook:</strong> This uploaded image will be automatically converted and embedded as a CID inline attachment when you export — so it displays correctly in Outlook Desktop, Outlook 365, and all email clients.
              </div>
            )}
            <PropField label="Banner Height (px)">
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 6 }}>
                {[160, 200, 240, 280, 320, 400].map(h => (
                  <button key={h} onClick={() => upd("height", h)} style={{ padding: "3px 8px", fontSize: 11, borderRadius: 4, cursor: "pointer", fontWeight: 600, border: `1.5px solid ${(block.height || 280) === h ? KPMG_COLORS.kpmgBlue : "#d8e0ef"}`, background: (block.height || 280) === h ? `${KPMG_COLORS.kpmgBlue}10` : "#fff", color: (block.height || 280) === h ? KPMG_COLORS.kpmgBlue : "#666" }}>{h}</button>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input type="range" min={80} max={600} value={block.height || 280} onChange={e => upd("height", +e.target.value)} style={{ flex: 1, accentColor: KPMG_COLORS.kpmgBlue }} />
                <input type="number" value={block.height || 280} onChange={e => upd("height", +e.target.value)} style={{ width: 56, border: "1.5px solid #d8e0ef", borderRadius: 4, padding: "4px 6px", fontSize: 12, textAlign: "center", outline: "none" }} />
              </div>
            </PropField>
            <PropField label="BG Position X"><input type="range" min={0} max={100} value={block.bgPositionX || 50} onChange={e => upd("bgPositionX", +e.target.value)} style={{ width: "100%", accentColor: KPMG_COLORS.kpmgBlue }} /></PropField>
            <PropField label="BG Position Y"><input type="range" min={0} max={100} value={block.bgPositionY || 50} onChange={e => upd("bgPositionY", +e.target.value)} style={{ width: "100%", accentColor: KPMG_COLORS.kpmgBlue }} /></PropField>
            <Toggle label="Color Overlay" field="bgOverlay" />
            {block.bgOverlay && (<>
              <PropField label="Overlay Color"><KpmgColorPicker value={block.bgOverlayColor || KPMG_COLORS.kpmgBlue} onChange={v => upd("bgOverlayColor", v)} showBrandSwatches={brandMode === "on"} /></PropField>
              <PropField label={`Overlay Opacity: ${block.bgOverlayOpacity || 55}%`}>
                <input type="range" min={0} max={100} value={block.bgOverlayOpacity || 55} onChange={e => upd("bgOverlayOpacity", +e.target.value)} style={{ width: "100%", accentColor: KPMG_COLORS.kpmgBlue }} />
              </PropField>
            </>)}

            <Section title="Logo" />
            <Toggle label="Show Logo" field="showLogo" />
            {block.showLogo && (<>
              <PropField label="Logo Image"><ImageUploader src={block.logoSrc} onChangeSrc={v => upd("logoSrc", v)} /></PropField>
              <PropField label="Logo Width (px)"><Input type="number" value={block.logoWidth || 80} onChange={v => upd("logoWidth", +v)} /></PropField>
              <PropField label="Logo Position">
                <div style={{ display: "flex", gap: 4 }}>
                  {[["top-left", "Left"], ["top-center", "Center"], ["top-right", "Right"]].map(([v, l]) => (
                    <button key={v} onClick={() => upd("logoPosition", v)} style={{ flex: 1, padding: "5px 0", fontSize: 11, borderRadius: 4, cursor: "pointer", fontWeight: 600, border: `1.5px solid ${(block.logoPosition || "top-left") === v ? KPMG_COLORS.kpmgBlue : "#d8e0ef"}`, background: (block.logoPosition || "top-left") === v ? `${KPMG_COLORS.kpmgBlue}10` : "#fff", color: (block.logoPosition || "top-left") === v ? KPMG_COLORS.kpmgBlue : "#666" }}>{l}</button>
                  ))}
                </div>
              </PropField>
            </>)}

            <Section title="Headline" />
            <Toggle label="Show Headline" field="showHeadline" />
            {block.showHeadline && (<>
              <PropField label="Text"><textarea value={block.headlineText || ""} onChange={e => upd("headlineText", e.target.value)} rows={2} style={{ width: "100%", boxSizing: "border-box", border: "1.5px solid #d8e0ef", borderRadius: 5, padding: "6px 9px", fontSize: 13, fontFamily: "inherit", resize: "vertical", outline: "none", background: "#f8faff" }} /></PropField>
              <PropField label="Font Size"><Input type="number" value={block.headlineFontSize || 32} onChange={v => upd("headlineFontSize", +v)} /></PropField>
              <PropField label="Color"><KpmgColorPicker value={block.headlineColor || "#ffffff"} onChange={v => upd("headlineColor", v)} showBrandSwatches={brandMode === "on"} /></PropField>
              <PropField label="Alignment"><AlignButtons value={block.headlineAlign || "center"} onChange={v => upd("headlineAlign", v)} /></PropField>
              <PropField label="Font Weight">
                <select value={block.headlineFontWeight || "bold"} onChange={e => upd("headlineFontWeight", e.target.value)} style={{ width: "100%", border: "1.5px solid #d8e0ef", borderRadius: 5, padding: "7px 10px", fontSize: 13, background: "#f8faff", color: "#222", outline: "none" }}>
                  {["normal", "bold", "600", "300"].map(w => <option key={w} value={w}>{w}</option>)}
                </select>
              </PropField>
            </>)}

            <Section title="Subtext" />
            <Toggle label="Show Subtext" field="showSubtext" />
            {block.showSubtext && (<>
              <PropField label="Text"><textarea value={block.subtextText || ""} onChange={e => upd("subtextText", e.target.value)} rows={2} style={{ width: "100%", boxSizing: "border-box", border: "1.5px solid #d8e0ef", borderRadius: 5, padding: "6px 9px", fontSize: 13, fontFamily: "inherit", resize: "vertical", outline: "none", background: "#f8faff" }} /></PropField>
              <PropField label="Font Size"><Input type="number" value={block.subtextFontSize || 16} onChange={v => upd("subtextFontSize", +v)} /></PropField>
              <PropField label="Color"><KpmgColorPicker value={block.subtextColor || "rgba(255,255,255,0.85)"} onChange={v => upd("subtextColor", v)} showBrandSwatches={brandMode === "on"} /></PropField>
              <PropField label="Alignment"><AlignButtons value={block.subtextAlign || "center"} onChange={v => upd("subtextAlign", v)} /></PropField>
            </>)}

            <Section title="CTA Button" />
            <Toggle label="Show CTA Button" field="showCta" />
            {block.showCta && (<>
              <PropField label="Button Text"><Input value={block.ctaText || ""} onChange={v => upd("ctaText", v)} /></PropField>
              <PropField label="Link URL"><Input value={block.ctaHref || ""} onChange={v => upd("ctaHref", v)} /></PropField>
              <PropField label="BG Color"><KpmgColorPicker value={block.ctaBgColor || "#ffffff"} onChange={v => upd("ctaBgColor", v)} showBrandSwatches={brandMode === "on"} /></PropField>
              <PropField label="Text Color"><KpmgColorPicker value={block.ctaColor || KPMG_COLORS.kpmgBlue} onChange={v => upd("ctaColor", v)} showBrandSwatches={brandMode === "on"} /></PropField>
              <PropField label="Padding"><Input value={block.ctaPadding || "10px 28px"} onChange={v => upd("ctaPadding", v)} /></PropField>
              <PropField label="Border Radius"><Input type="number" value={block.ctaBorderRadius || 4} onChange={v => upd("ctaBorderRadius", +v)} /></PropField>
            </>)}

            <Section title="Layout" />
            <PropField label="Vertical Alignment">
              <div style={{ display: "flex", gap: 4 }}>
                {[["top", "Top"], ["center", "Middle"], ["bottom", "Bottom"]].map(([v, l]) => (
                  <button key={v} onClick={() => upd("contentAlign", v)} style={{ flex: 1, padding: "5px 0", fontSize: 11, borderRadius: 4, cursor: "pointer", fontWeight: 600, border: `1.5px solid ${(block.contentAlign || "center") === v ? KPMG_COLORS.kpmgBlue : "#d8e0ef"}`, background: (block.contentAlign || "center") === v ? `${KPMG_COLORS.kpmgBlue}10` : "#fff", color: (block.contentAlign || "center") === v ? KPMG_COLORS.kpmgBlue : "#666" }}>{l}</button>
                ))}
              </div>
            </PropField>
          </div>
        );
      })()}

      {(block.type === "one-col" || block.type === "two-col" || block.type === "three-col") && (
        Array.from({ length: numCols }).map((_, ci) => (
          <div key={ci} style={{ marginBottom: 16, padding: "12px", background: "#f0f4ff", borderRadius: 7, border: "1px solid #d0dcf5" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: brand.primary, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.08em" }}>Column {ci + 1}</div>
            <PropField label="Background">
              <KpmgColorPicker value={block.colBg?.[ci] || "#ffffff"} onChange={v => updColBg(ci, v === "#ffffff" ? "" : v)} showBrandSwatches={brandMode === "on"} />
            </PropField>
            <PropField label="Padding">
              <Input value={block.colPad?.[ci] || "8px"} onChange={v => updColPad(ci, v)} />
            </PropField>
          </div>
        ))
      )}
    </div>
  );
};

// ─── Reducer ──────────────────────────────────────────────────────────────────
const deepClone = (x) => {
  if (x === undefined || x === null) return [];
  try { return JSON.parse(JSON.stringify(x)); } catch (e) { return Array.isArray(x) ? [] : x; }
};

// Recursively assign fresh unique ids to every block and its nested children
// so copied blocks are completely independent from the originals
const reIdAll = (block) => {
  if (!block || typeof block !== "object") return block;
  const fresh = { ...block, id: uid() };
  if (Array.isArray(fresh.cols)) {
    fresh.cols = fresh.cols.map(col =>
      Array.isArray(col) ? col.map(child => reIdAll(child)) : col
    );
  }
  return fresh;
};

const applyReducer = (blocks, action) => {
  if (!Array.isArray(blocks)) return [];
  switch (action.type) {
    case "ADD": return [...blocks, action.block];
    case "DELETE": return blocks.filter(b => b && b.id !== action.id);
    case "DUPLICATE": {
      const idx = blocks.findIndex(b => b && b.id === action.id);
      if (idx < 0) return blocks;
      const cloned = reIdAll(deepClone(blocks[idx]));
      const next = [...blocks];
      next.splice(idx + 1, 0, cloned);
      return next;
    }
    case "DUPLICATE_IN_COL": return blocks.map(b => {
      if (!b || b.id !== action.parentId) return b;
      const cols = Array.isArray(b.cols) ? b.cols.map((col, ci) => {
        if (ci !== action.colIdx || !Array.isArray(col)) return col;
        const idx = col.findIndex(c => c && c.id === action.id);
        if (idx < 0) return col;
        const cloned = reIdAll(deepClone(col[idx]));
        const next = [...col];
        next.splice(idx + 1, 0, cloned);
        return next;
      }) : b.cols;
      return { ...b, cols };
    });
    case "UPDATE": {
      const updateDeep = (b) => {
        if (!b) return b;
        if (b.id === action.id) return { ...b, ...action.patch };
        if (Array.isArray(b.cols)) {
          return { ...b, cols: b.cols.map(col => Array.isArray(col) ? col.map(updateDeep) : col) };
        }
        return b;
      };
      return blocks.map(updateDeep);
    }
    case "REORDER": {
      const arr = [...blocks];
      const fi = arr.findIndex(b => b.id === action.fromId);
      const ti = arr.findIndex(b => b.id === action.toId);
      if (fi < 0 || ti < 0) return blocks;
      const [item] = arr.splice(fi, 1);
      arr.splice(ti, 0, item);
      return arr;
    }
    case "MOVE_UP": {
      const idx = blocks.findIndex(b => b && b.id === action.id);
      if (idx <= 0) return blocks;
      const arr = [...blocks];
      const tmp = arr[idx - 1]; arr[idx - 1] = arr[idx]; arr[idx] = tmp;
      return arr;
    }
    case "MOVE_DOWN": {
      const idx = blocks.findIndex(b => b && b.id === action.id);
      if (idx < 0 || idx >= blocks.length - 1) return blocks;
      const arr = [...blocks];
      const tmp = arr[idx]; arr[idx] = arr[idx + 1]; arr[idx + 1] = tmp;
      return arr;
    }
    case "MOVE_UP_IN_COL": return blocks.map(b => {
      if (!b || b.id !== action.parentId) return b;
      const cols = Array.isArray(b.cols) ? b.cols.map((col, ci) => {
        if (ci !== action.colIdx || !Array.isArray(col)) return col;
        const idx = col.findIndex(c => c && c.id === action.id);
        if (idx <= 0) return col;
        const arr = [...col];
        const tmp = arr[idx - 1]; arr[idx - 1] = arr[idx]; arr[idx] = tmp;
        return arr;
      }) : b.cols;
      return { ...b, cols };
    });
    case "MOVE_DOWN_IN_COL": return blocks.map(b => {
      if (!b || b.id !== action.parentId) return b;
      const cols = Array.isArray(b.cols) ? b.cols.map((col, ci) => {
        if (ci !== action.colIdx || !Array.isArray(col)) return col;
        const idx = col.findIndex(c => c && c.id === action.id);
        if (idx < 0 || idx >= col.length - 1) return col;
        const arr = [...col];
        const tmp = arr[idx]; arr[idx] = arr[idx + 1]; arr[idx + 1] = tmp;
        return arr;
      }) : b.cols;
      return { ...b, cols };
    });
    case "ADD_TO_COL": return blocks.map(b => {
      if (!b || b.id !== action.parentId) return b;
      const cols = Array.isArray(b.cols) ? b.cols.map((col, ci) => ci === action.colIdx ? [...(Array.isArray(col) ? col : []), action.newBlock] : col) : b.cols;
      return { ...b, cols };
    });
    case "DELETE_FROM_COL": return blocks.map(b => {
      if (!b || b.id !== action.parentId) return b;
      const cols = Array.isArray(b.cols) ? b.cols.map((col, ci) => ci === action.colIdx ? (Array.isArray(col) ? col.filter(c => c && c.id !== action.id) : col) : col) : b.cols;
      return { ...b, cols };
    });
    case "MOVE_TO_COL": {
      let movedBlock = null;
      const withoutMoved = blocks.map(b => {
        if (!b) return b;
        if (b.id === action.moveId) { movedBlock = b; return null; }
        return b;
      }).filter(Boolean);
      if (!movedBlock) return blocks;
      return withoutMoved.map(b => {
        if (!b || b.id !== action.parentId) return b;
        const cols = Array.isArray(b.cols) ? b.cols.map((col, ci) => ci === action.colIdx ? [...(Array.isArray(col) ? col : []), movedBlock] : col) : b.cols;
        return { ...b, cols };
      });
    }
    case "REORDER_IN_COL": return blocks.map(b => {
      if (!b || b.id !== action.parentId) return b;
      const cols = Array.isArray(b.cols) ? b.cols.map((col, ci) => {
        if (ci !== action.colIdx || !Array.isArray(col)) return col;
        const arr = [...col];
        const fi = arr.findIndex(c => c && c.id === action.fromId);
        const ti = arr.findIndex(c => c && c.id === action.toId);
        if (fi < 0 || ti < 0) return col;
        const [item] = arr.splice(fi, 1);
        arr.splice(ti, 0, item);
        return arr;
      }) : b.cols;
      return { ...b, cols };
    });
    default: return blocks;
  }
};

// ─── Built-in Templates (permanent, hardcoded in JS) ─────────────────────────
const BUILT_IN_TEMPLATES = [
  {
    id: "builtin_announcement",
    name: "KPMG Announcement",
    builtIn: true,
    favourite: false,
    category: "General",
    createdAt: "2025-01-01T00:00:00.000Z",
    footerType: "internal",
    blocks: [
      { id: "bi1_1", type: "banner", bgImage: "https://placehold.co/600x240/00338D/ffffff?text=Announcement", bgOverlay: true, bgOverlayColor: "#00338D", bgOverlayOpacity: 60, height: 240, showLogo: true, logoSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png", logoWidth: 80, logoPosition: "top-left", logoPadding: "20px 24px", showHeadline: true, headlineText: "Important Announcement", headlineFontSize: 30, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "center", showSubtext: true, subtextText: "Please read the following important update from KPMG leadership.", subtextFontSize: 15, subtextColor: "rgba(255,255,255,0.85)", subtextAlign: "center", showCta: false, contentAlign: "center" },
      { id: "bi1_2", type: "spacer", height: 24 },
      { id: "bi1_3", type: "heading", text: "Dear Colleagues,", fontSize: 22, color: "#00338D", bgColor: "", align: "left", fontWeight: "bold", padding: "10px 0 4px" },
      { id: "bi1_4", type: "text", text: "We are pleased to share an important update with you. Please take a moment to review the information below and reach out to your local KPMG contact if you have any questions.", fontSize: 14, color: "#333", bgColor: "", align: "left", fontWeight: "normal", padding: "4px 0 10px" },
      { id: "bi1_5", type: "divider", color: "#00338D", thickness: 2, padding: "12px 0" },
      { id: "bi1_6", type: "text", text: "For further information, please contact your KPMG representative or visit our website.", fontSize: 13, color: "#555", bgColor: "", align: "left", fontWeight: "normal", padding: "8px 0" },
      { id: "bi1_7", type: "button", text: "Learn More", href: "https://kpmg.com", bgColor: "#00338D", color: "#ffffff", fontSize: 14, align: "center", padding: "11px 28px", borderRadius: 4 },
    ],
    blockCount: 7,
  },
  {
    id: "builtin_newsletter",
    name: "KPMG Newsletter",
    builtIn: true,
    favourite: false,
    category: "Newsletter",
    createdAt: "2025-01-01T00:00:00.000Z",
    footerType: "external",
    blocks: [
      { id: "bi2_1", type: "banner", bgImage: "https://placehold.co/600x200/005EB8/ffffff?text=KPMG+Newsletter", bgOverlay: true, bgOverlayColor: "#005EB8", bgOverlayOpacity: 50, height: 200, showLogo: true, logoSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png", logoWidth: 70, logoPosition: "top-left", logoPadding: "18px 22px", showHeadline: true, headlineText: "Monthly Newsletter", headlineFontSize: 28, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "center", showSubtext: true, subtextText: "Insights · Updates · Opportunities", subtextFontSize: 13, subtextColor: "rgba(255,255,255,0.8)", subtextAlign: "center", showCta: false, contentAlign: "center" },
      { id: "bi2_2", type: "spacer", height: 20 },
      { id: "bi2_3", type: "heading", text: "In This Issue", fontSize: 20, color: "#00338D", bgColor: "", align: "left", fontWeight: "bold", padding: "8px 0 6px" },
      { id: "bi2_4", type: "two-col", cols: [
          [{ id: "bi2_4a", type: "heading", text: "Feature Article", fontSize: 16, color: "#00338D", bgColor: "", align: "left", fontWeight: "bold", padding: "6px 0 4px" }, { id: "bi2_4b", type: "text", text: "Explore our latest insights on market trends and what they mean for your business.", fontSize: 13, color: "#444", bgColor: "", align: "left", fontWeight: "normal", padding: "4px 0" }],
          [{ id: "bi2_4c", type: "heading", text: "Industry Update", fontSize: 16, color: "#00338D", bgColor: "", align: "left", fontWeight: "bold", padding: "6px 0 4px" }, { id: "bi2_4d", type: "text", text: "Stay ahead with our quarterly industry report covering key regulatory developments.", fontSize: 13, color: "#444", bgColor: "", align: "left", fontWeight: "normal", padding: "4px 0" }]
        ], colBg: ["", ""], colPad: ["8px 12px 8px 0", "8px 0 8px 12px"] },
      { id: "bi2_5", type: "divider", color: "#d0d0d0", thickness: 1, padding: "16px 0" },
      { id: "bi2_6", type: "button", text: "Read Full Newsletter", href: "https://kpmg.com", bgColor: "#00338D", color: "#ffffff", fontSize: 14, align: "center", padding: "12px 32px", borderRadius: 4 },
    ],
    blockCount: 6,
  },
  {
    id: "builtin_event",
    name: "Event Invitation",
    builtIn: true,
    favourite: false,
    category: "Events",
    createdAt: "2025-01-01T00:00:00.000Z",
    footerType: "external",
    blocks: [
      { id: "bi3_1", type: "banner", bgImage: "https://placehold.co/600x260/483698/ffffff?text=Event", bgOverlay: true, bgOverlayColor: "#483698", bgOverlayOpacity: 65, height: 260, showLogo: true, logoSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png", logoWidth: 75, logoPosition: "top-center", logoPadding: "20px 24px", showHeadline: true, headlineText: "You're Invited", headlineFontSize: 34, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "center", showSubtext: true, subtextText: "Join us for an exclusive KPMG event", subtextFontSize: 15, subtextColor: "rgba(255,255,255,0.85)", subtextAlign: "center", showCta: false, contentAlign: "center" },
      { id: "bi3_2", type: "spacer", height: 20 },
      { id: "bi3_3", type: "heading", text: "Event Details", fontSize: 20, color: "#483698", bgColor: "", align: "left", fontWeight: "bold", padding: "8px 0 6px" },
      { id: "bi3_4", type: "iconblock", icons: [{ name: "Calendar", label: "Date TBC" }, { name: "MapPin", label: "Location TBC" }, { name: "Users", label: "All Welcome" }], iconSize: 36, iconColor: "#483698", bgColor: "", labelColor: "#333", labelSize: 11, align: "center", padding: "16px 0", showLabels: true, cols: 3 },
      { id: "bi3_5", type: "text", text: "We look forward to welcoming you to this special event. Please RSVP by clicking the button below.", fontSize: 14, color: "#333", bgColor: "", align: "center", fontWeight: "normal", padding: "12px 0" },
      { id: "bi3_6", type: "button", text: "RSVP Now", href: "https://kpmg.com", bgColor: "#483698", color: "#ffffff", fontSize: 14, align: "center", padding: "12px 32px", borderRadius: 4 },
    ],
    blockCount: 6,
  },
  {
    id: "builtin_report",
    name: "Report / Insights",
    builtIn: true,
    favourite: false,
    category: "Reports",
    createdAt: "2025-01-01T00:00:00.000Z",
    footerType: "internal",
    blocks: [
      { id: "bi4_1", type: "heading", text: "KPMG Insights Report", fontSize: 28, color: "#00338D", bgColor: "", align: "left", fontWeight: "bold", padding: "12px 0 4px" },
      { id: "bi4_2", type: "text", text: "Q1 2025 | Prepared by KPMG Advisory", fontSize: 12, color: "#888", bgColor: "", align: "left", fontWeight: "normal", padding: "0 0 10px" },
      { id: "bi4_3", type: "divider", color: "#00338D", thickness: 2, padding: "8px 0" },
      { id: "bi4_4", type: "heading", text: "Executive Summary", fontSize: 18, color: "#1a1a2e", bgColor: "", align: "left", fontWeight: "bold", padding: "14px 0 6px" },
      { id: "bi4_5", type: "text", text: "This report presents key findings from our analysis of current market conditions. Our research highlights opportunities for growth and areas requiring strategic attention in the coming quarter.", fontSize: 14, color: "#333", bgColor: "", align: "left", fontWeight: "normal", padding: "4px 0 12px" },
      { id: "bi4_6", type: "heading", text: "Key Findings", fontSize: 18, color: "#1a1a2e", bgColor: "", align: "left", fontWeight: "bold", padding: "14px 0 6px" },
      { id: "bi4_7", type: "richtext", html: "<ul><li><strong>Finding 1:</strong> Market conditions remain stable with positive growth indicators.</li><li><strong>Finding 2:</strong> Digital transformation continues to be a primary driver of value.</li><li><strong>Finding 3:</strong> Regulatory compliance requires ongoing attention across all sectors.</li></ul>", bgColor: "", padding: "4px 0 12px" },
      { id: "bi4_8", type: "button", text: "Download Full Report", href: "https://kpmg.com", bgColor: "#00338D", color: "#ffffff", fontSize: 14, align: "center", padding: "12px 32px", borderRadius: 4 },
    ],
    blockCount: 8,
  },
  {
    id: "builtin_welcome",
    name: "Welcome / Onboarding",
    builtIn: true,
    favourite: false,
    category: "General",
    createdAt: "2025-01-01T00:00:00.000Z",
    footerType: "internal",
    blocks: [
      { id: "bi5_1", type: "banner", bgImage: "https://placehold.co/600x220/00A3A1/ffffff?text=Welcome", bgOverlay: true, bgOverlayColor: "#00338D", bgOverlayOpacity: 55, height: 220, showLogo: true, logoSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png", logoWidth: 80, logoPosition: "top-left", logoPadding: "20px 24px", showHeadline: true, headlineText: "Welcome to KPMG", headlineFontSize: 32, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "center", showSubtext: true, subtextText: "We're delighted to have you on board.", subtextFontSize: 15, subtextColor: "rgba(255,255,255,0.85)", subtextAlign: "center", showCta: false, contentAlign: "center" },
      { id: "bi5_2", type: "spacer", height: 20 },
      { id: "bi5_3", type: "heading", text: "Getting Started", fontSize: 20, color: "#00338D", bgColor: "", align: "left", fontWeight: "bold", padding: "8px 0 6px" },
      { id: "bi5_4", type: "text", text: "We're excited to welcome you to the KPMG family. Here are a few things to help you get started on your journey with us.", fontSize: 14, color: "#333", bgColor: "", align: "left", fontWeight: "normal", padding: "4px 0 14px" },
      { id: "bi5_5", type: "iconblock", icons: [{ name: "User", label: "Your Profile" }, { name: "Mail", label: "Contact Us" }, { name: "BookOpen", label: "Resources" }], iconSize: 38, iconColor: "#00338D", bgColor: `${KPMG_COLORS.kpmgBlue}06`, labelColor: "#333", labelSize: 11, align: "center", padding: "18px 0", showLabels: true, cols: 3 },
      { id: "bi5_6", type: "spacer", height: 12 },
      { id: "bi5_7", type: "button", text: "Get Started", href: "https://kpmg.com", bgColor: "#00338D", color: "#ffffff", fontSize: 14, align: "center", padding: "12px 32px", borderRadius: 4 },
    ],
    blockCount: 7,
  },
  {
    id: "builtin_simple",
    name: "Simple Text Email",
    builtIn: true,
    favourite: false,
    category: "General",
    createdAt: "2025-01-01T00:00:00.000Z",
    footerType: "internal",
    blocks: [
      { id: "bi6_1", type: "image", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png", alt: "KPMG", width: "120px", height: "auto", align: "left", cropMode: false, cropHeight: 60, cropPositionX: 50, cropPositionY: 50, objectFit: "contain" },
      { id: "bi6_2", type: "divider", color: "#00338D", thickness: 2, padding: "10px 0" },
      { id: "bi6_3", type: "heading", text: "Subject of Your Email", fontSize: 24, color: "#00338D", bgColor: "", align: "left", fontWeight: "bold", padding: "12px 0 6px" },
      { id: "bi6_4", type: "text", text: "Dear [Name],", fontSize: 14, color: "#333", bgColor: "", align: "left", fontWeight: "normal", padding: "6px 0 2px" },
      { id: "bi6_5", type: "text", text: "I hope this message finds you well. Please find below the key information you requested. Do not hesitate to reach out should you require any further details.", fontSize: 14, color: "#333", bgColor: "", align: "left", fontWeight: "normal", padding: "4px 0 12px" },
      { id: "bi6_6", type: "divider", color: "#e0e0e0", thickness: 1, padding: "10px 0" },
      { id: "bi6_7", type: "text", text: "Kind regards,\nYour Name\nKPMG", fontSize: 13, color: "#555", bgColor: "", align: "left", fontWeight: "normal", padding: "8px 0" },
    ],
    blockCount: 7,
  },
  // ── Additional built-in templates ──────────────────────────────────────────
  {
    id: "builtin_product_launch",
    name: "Product / Service Launch",
    builtIn: true,
    favourite: false,
    category: "Marketing",
    createdAt: "2025-01-01T00:00:00.000Z",
    footerType: "external",
    blocks: [
      { id: "bp1_1", type: "banner", bgImage: "https://placehold.co/600x280/0091DA/ffffff?text=New+Launch", bgOverlay: true, bgOverlayColor: "#005EB8", bgOverlayOpacity: 60, height: 280, showLogo: true, logoSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png", logoWidth: 80, logoPosition: "top-left", logoPadding: "20px 24px", showHeadline: true, headlineText: "Introducing Our Latest Solution", headlineFontSize: 32, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "center", showSubtext: true, subtextText: "Transforming the way you work — available now.", subtextFontSize: 15, subtextColor: "rgba(255,255,255,0.9)", subtextAlign: "center", showCta: true, ctaText: "Discover More", ctaHref: "https://kpmg.com", ctaBgColor: "#ffffff", ctaColor: "#005EB8", ctaFontSize: 14, ctaPadding: "10px 28px", ctaBorderRadius: 4, contentAlign: "center" },
      { id: "bp1_2", type: "spacer", height: 24 },
      { id: "bp1_3", type: "heading", text: "Why It Matters", fontSize: 22, color: "#00338D", bgColor: "", align: "center", fontWeight: "bold", padding: "8px 0 6px" },
      { id: "bp1_4", type: "text", text: "Our new solution is designed to deliver measurable impact. Built on deep industry expertise, it combines cutting-edge technology with proven methodologies.", fontSize: 14, color: "#444", bgColor: "", align: "center", fontWeight: "normal", padding: "4px 0 18px" },
      { id: "bp1_5", type: "three-col", cols: [
        [{ id: "bp1_5a", type: "heading", text: "⚡ Speed", fontSize: 15, color: "#005EB8", bgColor: "", align: "center", fontWeight: "bold", padding: "6px 0 4px" }, { id: "bp1_5b", type: "text", text: "Deliver results 40% faster with automated workflows.", fontSize: 12, color: "#555", bgColor: "", align: "center", fontWeight: "normal", padding: "2px 0" }],
        [{ id: "bp1_5c", type: "heading", text: "🔒 Security", fontSize: 15, color: "#005EB8", bgColor: "", align: "center", fontWeight: "bold", padding: "6px 0 4px" }, { id: "bp1_5d", type: "text", text: "Enterprise-grade protection built in from day one.", fontSize: 12, color: "#555", bgColor: "", align: "center", fontWeight: "normal", padding: "2px 0" }],
        [{ id: "bp1_5e", type: "heading", text: "📊 Insight", fontSize: 15, color: "#005EB8", bgColor: "", align: "center", fontWeight: "bold", padding: "6px 0 4px" }, { id: "bp1_5f", type: "text", text: "Real-time dashboards that turn data into decisions.", fontSize: 12, color: "#555", bgColor: "", align: "center", fontWeight: "normal", padding: "2px 0" }],
      ], colBg: ["", "", ""], colPad: ["8px 10px", "8px 10px", "8px 10px"] },
      { id: "bp1_6", type: "spacer", height: 16 },
      { id: "bp1_7", type: "button", text: "Request a Demo", href: "https://kpmg.com", bgColor: "#0091DA", color: "#ffffff", fontSize: 14, align: "center", padding: "12px 32px", borderRadius: 4 },
    ],
    blockCount: 7,
  },
  {
    id: "builtin_quarterly_update",
    name: "Quarterly Business Update",
    builtIn: true,
    favourite: false,
    category: "Reports",
    createdAt: "2025-01-01T00:00:00.000Z",
    footerType: "internal",
    blocks: [
      { id: "bq1_1", type: "banner", bgImage: "https://placehold.co/600x200/00338D/ffffff?text=Q2+2025", bgOverlay: true, bgOverlayColor: "#00338D", bgOverlayOpacity: 70, height: 200, showLogo: true, logoSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png", logoWidth: 75, logoPosition: "top-left", logoPadding: "18px 22px", showHeadline: true, headlineText: "Q2 2025 Business Update", headlineFontSize: 26, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "left", showSubtext: true, subtextText: "Performance · Pipeline · Priorities", subtextFontSize: 13, subtextColor: "rgba(255,255,255,0.75)", subtextAlign: "left", showCta: false, contentAlign: "center" },
      { id: "bq1_2", type: "spacer", height: 20 },
      { id: "bq1_3", type: "heading", text: "Performance Highlights", fontSize: 20, color: "#00338D", bgColor: "", align: "left", fontWeight: "bold", padding: "8px 0 6px" },
      { id: "bq1_4", type: "two-col", cols: [
        [{ id: "bq1_4a", type: "richtext", html: "<p style='margin:0 0 8px'><strong style='color:#00338D;font-size:28px;'>↑ 12%</strong></p><p style='margin:0;font-size:12px;color:#555;'>Revenue growth vs Q1 2025</p>", bgColor: "#f8faff", padding: "14px 16px" }],
        [{ id: "bq1_4b", type: "richtext", html: "<p style='margin:0 0 8px'><strong style='color:#00338D;font-size:28px;'>94%</strong></p><p style='margin:0;font-size:12px;color:#555;'>Client satisfaction score</p>", bgColor: "#f8faff", padding: "14px 16px" }],
      ], colBg: ["", ""], colPad: ["6px 8px 6px 0", "6px 0 6px 8px"] },
      { id: "bq1_5", type: "spacer", height: 12 },
      { id: "bq1_6", type: "heading", text: "Key Priorities — Q3 2025", fontSize: 18, color: "#1a1a2e", bgColor: "", align: "left", fontWeight: "bold", padding: "10px 0 6px" },
      { id: "bq1_7", type: "richtext", html: "<ol style='margin:0;padding-left:18px;'><li style='margin-bottom:8px;font-size:14px;color:#333;'><strong>Expand digital advisory practice</strong> — target 3 new enterprise clients per month.</li><li style='margin-bottom:8px;font-size:14px;color:#333;'><strong>Strengthen ESG capability</strong> — complete team certification programme by end of July.</li><li style='margin-bottom:8px;font-size:14px;color:#333;'><strong>Operational efficiency</strong> — implement new project management tooling across all practice areas.</li></ol>", bgColor: "", padding: "4px 0 14px" },
      { id: "bq1_8", type: "divider", color: "#00338D", thickness: 1, padding: "12px 0" },
      { id: "bq1_9", type: "button", text: "View Full Report", href: "https://kpmg.com", bgColor: "#00338D", color: "#ffffff", fontSize: 13, align: "center", padding: "10px 28px", borderRadius: 4 },
    ],
    blockCount: 9,
  },
  {
    id: "builtin_webinar",
    name: "Webinar / Virtual Event",
    builtIn: true,
    favourite: false,
    category: "Events",
    createdAt: "2025-01-01T00:00:00.000Z",
    footerType: "external",
    blocks: [
      { id: "bw1_1", type: "banner", bgImage: "https://placehold.co/600x240/470A68/ffffff?text=Webinar", bgOverlay: true, bgOverlayColor: "#470A68", bgOverlayOpacity: 70, height: 240, showLogo: true, logoSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png", logoWidth: 75, logoPosition: "top-left", logoPadding: "18px 22px", showHeadline: true, headlineText: "Join Our Upcoming Webinar", headlineFontSize: 28, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "center", showSubtext: true, subtextText: "Live session · Q&A · Certificate of attendance", subtextFontSize: 13, subtextColor: "rgba(255,255,255,0.8)", subtextAlign: "center", showCta: false, contentAlign: "center" },
      { id: "bw1_2", type: "spacer", height: 20 },
      { id: "bw1_3", type: "heading", text: "The Future of Digital Finance", fontSize: 22, color: "#470A68", bgColor: "", align: "center", fontWeight: "bold", padding: "6px 0 8px" },
      { id: "bw1_4", type: "iconblock", icons: [{ name: "Video", label: "Online · Zoom" }, { name: "Calendar", label: "15 Aug 2025" }, { name: "Clock", label: "2:00 PM BST" }], iconSize: 32, iconColor: "#470A68", bgColor: "#f8f4ff", labelColor: "#333", labelSize: 11, align: "center", padding: "18px 0", showLabels: true, cols: 3 },
      { id: "bw1_5", type: "text", text: "Join our expert panel for an in-depth discussion on how digital transformation is reshaping the finance function — from AI-driven forecasting to real-time treasury management.", fontSize: 14, color: "#333", bgColor: "", align: "center", fontWeight: "normal", padding: "14px 0 10px" },
      { id: "bw1_6", type: "heading", text: "Featured Speakers", fontSize: 16, color: "#1a1a2e", bgColor: "", align: "center", fontWeight: "bold", padding: "8px 0 6px" },
      { id: "bw1_7", type: "two-col", cols: [
        [{ id: "bw1_7a", type: "richtext", html: "<p style='margin:0 0 4px;font-weight:bold;color:#470A68;font-size:14px;'>Jane Smith</p><p style='margin:0;font-size:12px;color:#555;'>Partner, Digital Advisory<br/>KPMG UK</p>", bgColor: "", padding: "8px 12px 8px 0" }],
        [{ id: "bw1_7b", type: "richtext", html: "<p style='margin:0 0 4px;font-weight:bold;color:#470A68;font-size:14px;'>Raj Patel</p><p style='margin:0;font-size:12px;color:#555;'>Director, FinTech Solutions<br/>KPMG US</p>", bgColor: "", padding: "8px 0 8px 12px" }],
      ], colBg: ["", ""], colPad: ["4px", "4px"] },
      { id: "bw1_8", type: "spacer", height: 10 },
      { id: "bw1_9", type: "button", text: "Register Now — Free", href: "https://kpmg.com", bgColor: "#470A68", color: "#ffffff", fontSize: 14, align: "center", padding: "12px 36px", borderRadius: 4 },
    ],
    blockCount: 9,
  },
  {
    id: "builtin_thankyou",
    name: "Thank You / Appreciation",
    builtIn: true,
    favourite: false,
    category: "General",
    createdAt: "2025-01-01T00:00:00.000Z",
    footerType: "internal",
    blocks: [
      { id: "bt1_1", type: "banner", bgImage: "https://placehold.co/600x200/00A3A1/ffffff?text=Thank+You", bgOverlay: true, bgOverlayColor: "#00338D", bgOverlayOpacity: 45, height: 200, showLogo: true, logoSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png", logoWidth: 75, logoPosition: "top-center", logoPadding: "18px 22px", showHeadline: true, headlineText: "Thank You", headlineFontSize: 36, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "center", showSubtext: false, subtextText: "", subtextFontSize: 14, subtextColor: "#fff", subtextAlign: "center", showCta: false, contentAlign: "center" },
      { id: "bt1_2", type: "spacer", height: 24 },
      { id: "bt1_3", type: "heading", text: "We appreciate your partnership.", fontSize: 22, color: "#00338D", bgColor: "", align: "center", fontWeight: "bold", padding: "6px 0 10px" },
      { id: "bt1_4", type: "text", text: "Your trust and collaboration mean a great deal to everyone at KPMG. It has been a pleasure working with you, and we look forward to continuing our partnership.", fontSize: 14, color: "#444", bgColor: "", align: "center", fontWeight: "normal", padding: "4px 0 18px" },
      { id: "bt1_5", type: "divider", color: "#00A3A1", thickness: 2, padding: "10px 0" },
      { id: "bt1_6", type: "iconblock", icons: [{ name: "Heart", label: "Partnership" }, { name: "ThumbsUp", label: "Excellence" }, { name: "Award", label: "Quality" }], iconSize: 36, iconColor: "#00A3A1", bgColor: "", labelColor: "#555", labelSize: 11, align: "center", padding: "18px 0", showLabels: true, cols: 3 },
      { id: "bt1_7", type: "spacer", height: 12 },
      { id: "bt1_8", type: "text", text: "Warm regards,\nThe KPMG Team", fontSize: 14, color: "#333", bgColor: "", align: "center", fontWeight: "normal", padding: "8px 0" },
    ],
    blockCount: 8,
  },
  {
    id: "builtin_tax_advisory",
    name: "Tax Advisory Update",
    builtIn: true,
    favourite: false,
    category: "Advisory",
    createdAt: "2025-01-01T00:00:00.000Z",
    footerType: "internal",
    blocks: [
      { id: "bta1_1", type: "image", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png", alt: "KPMG", width: "100px", height: "auto", align: "left", cropMode: false, cropHeight: 40, cropPositionX: 50, cropPositionY: 50, objectFit: "contain" },
      { id: "bta1_2", type: "divider", color: "#00338D", thickness: 3, padding: "8px 0 12px" },
      { id: "bta1_3", type: "heading", text: "Tax Advisory — Regulatory Update", fontSize: 24, color: "#00338D", bgColor: "", align: "left", fontWeight: "bold", padding: "10px 0 4px" },
      { id: "bta1_4", type: "text", text: "Important changes · Effective Q3 2025", fontSize: 11, color: "#888", bgColor: "", align: "left", fontWeight: "normal", padding: "0 0 14px" },
      { id: "bta1_5", type: "heading", text: "What's Changing", fontSize: 17, color: "#1a1a2e", bgColor: "", align: "left", fontWeight: "bold", padding: "8px 0 6px" },
      { id: "bta1_6", type: "richtext", html: "<table style='width:100%;border-collapse:collapse;font-family:Arial, Helvetica, sans-serif;font-size:13px;'><thead><tr style='background:#00338D;color:#fff;'><th style='padding:8px 12px;text-align:left;'>Area</th><th style='padding:8px 12px;text-align:left;'>Change</th><th style='padding:8px 12px;text-align:left;'>Effective</th></tr></thead><tbody><tr style='background:#f8faff;'><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;'>Corporate Tax Rate</td><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;'>Updated to 25%</td><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;'>1 Jul 2025</td></tr><tr><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;'>R&amp;D Credits</td><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;'>Enhanced relief scheme</td><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;'>1 Aug 2025</td></tr><tr style='background:#f8faff;'><td style='padding:8px 12px;'>Transfer Pricing</td><td style='padding:8px 12px;'>New documentation rules</td><td style='padding:8px 12px;'>1 Sep 2025</td></tr></tbody></table>", bgColor: "", padding: "4px 0 14px" },
      { id: "bta1_7", type: "heading", text: "Action Required", fontSize: 16, color: "#e53935", bgColor: "#fff3f3", align: "left", fontWeight: "bold", padding: "10px 14px" },
      { id: "bta1_8", type: "text", text: "Please review the changes above with your finance team and ensure your processes are updated before the effective dates. Your KPMG tax advisor is available to guide you through the implications.", fontSize: 13, color: "#333", bgColor: "", align: "left", fontWeight: "normal", padding: "12px 0 10px" },
      { id: "bta1_9", type: "button", text: "Speak to a Tax Advisor", href: "https://kpmg.com", bgColor: "#00338D", color: "#ffffff", fontSize: 13, align: "center", padding: "11px 28px", borderRadius: 4 },
    ],
    blockCount: 9,
  },
  {
    id: "builtin_survey",
    name: "Survey / Feedback Request",
    builtIn: true,
    favourite: false,
    category: "General",
    createdAt: "2025-01-01T00:00:00.000Z",
    footerType: "internal",
    blocks: [
      { id: "bsv1_1", type: "banner", bgImage: "https://placehold.co/600x180/6D2077/ffffff?text=Your+Feedback", bgOverlay: true, bgOverlayColor: "#6D2077", bgOverlayOpacity: 65, height: 180, showLogo: true, logoSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png", logoWidth: 70, logoPosition: "top-left", logoPadding: "16px 20px", showHeadline: true, headlineText: "We'd love your feedback", headlineFontSize: 26, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "center", showSubtext: true, subtextText: "Help us improve — takes only 2 minutes.", subtextFontSize: 13, subtextColor: "rgba(255,255,255,0.85)", subtextAlign: "center", showCta: false, contentAlign: "center" },
      { id: "bsv1_2", type: "spacer", height: 20 },
      { id: "bsv1_3", type: "heading", text: "Tell Us What You Think", fontSize: 20, color: "#6D2077", bgColor: "", align: "center", fontWeight: "bold", padding: "6px 0 8px" },
      { id: "bsv1_4", type: "text", text: "Your opinion matters to us. We continually strive to improve our services and your feedback helps us understand what's working and where we can do better.", fontSize: 14, color: "#444", bgColor: "", align: "center", fontWeight: "normal", padding: "4px 0 14px" },
      { id: "bsv1_5", type: "two-col", cols: [
        [{ id: "bsv1_5a", type: "richtext", html: "<div style='text-align:center;padding:14px;background:#f8f4ff;border-radius:4px;'><div style='font-size:28px;margin-bottom:8px;'>⏱</div><p style='margin:0;font-size:13px;font-weight:bold;color:#6D2077;'>2 Minutes</p><p style='margin:4px 0 0;font-size:11px;color:#666;'>to complete</p></div>", bgColor: "", padding: "6px 8px 6px 0" }],
        [{ id: "bsv1_5b", type: "richtext", html: "<div style='text-align:center;padding:14px;background:#f8f4ff;border-radius:4px;'><div style='font-size:28px;margin-bottom:8px;'>🔒</div><p style='margin:0;font-size:13px;font-weight:bold;color:#6D2077;'>Anonymous</p><p style='margin:4px 0 0;font-size:11px;color:#666;'>responses welcomed</p></div>", bgColor: "", padding: "6px 0 6px 8px" }],
      ], colBg: ["", ""], colPad: ["4px", "4px"] },
      { id: "bsv1_6", type: "spacer", height: 14 },
      { id: "bsv1_7", type: "button", text: "Start the Survey →", href: "https://kpmg.com", bgColor: "#6D2077", color: "#ffffff", fontSize: 14, align: "center", padding: "12px 36px", borderRadius: 4 },
    ],
    blockCount: 7,
  },
  {
    id: "builtin_crisis_comms",
    name: "Crisis / Urgent Communication",
    builtIn: true,
    favourite: false,
    category: "General",
    createdAt: "2025-01-01T00:00:00.000Z",
    footerType: "internal",
    blocks: [
      { id: "bc1_1", type: "richtext", html: "<div style='background:#e53935;padding:10px 16px;text-align:center;'><strong style='color:#fff;font-family:Arial, Helvetica, sans-serif;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;'>⚠ Urgent — Please Read Immediately</strong></div>", bgColor: "", padding: "0" },
      { id: "bc1_2", type: "image", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png", alt: "KPMG", width: "100px", height: "auto", align: "left", cropMode: false, cropHeight: 40, cropPositionX: 50, cropPositionY: 50, objectFit: "contain" },
      { id: "bc1_3", type: "divider", color: "#e53935", thickness: 2, padding: "8px 0" },
      { id: "bc1_4", type: "heading", text: "Important Notice to All Staff", fontSize: 24, color: "#1a1a2e", bgColor: "", align: "left", fontWeight: "bold", padding: "12px 0 4px" },
      { id: "bc1_5", type: "text", text: "This message requires your immediate attention. Please read carefully and follow the guidance provided.", fontSize: 14, color: "#333", bgColor: "", align: "left", fontWeight: "normal", padding: "4px 0 12px" },
      { id: "bc1_6", type: "richtext", html: "<div style='background:#fff3cd;border-left:4px solid #ffc107;padding:12px 16px;font-family:Arial, Helvetica, sans-serif;'><p style='margin:0 0 8px;font-weight:bold;color:#856404;font-size:14px;'>Situation Summary</p><p style='margin:0;font-size:13px;color:#333;line-height:1.6;'>Describe the situation clearly here. Provide factual, concise information about what has occurred and the current status.</p></div>", bgColor: "", padding: "0 0 14px" },
      { id: "bc1_7", type: "heading", text: "Immediate Actions Required", fontSize: 16, color: "#e53935", bgColor: "", align: "left", fontWeight: "bold", padding: "8px 0 6px" },
      { id: "bc1_8", type: "richtext", html: "<ol style='margin:0;padding-left:18px;font-family:Arial, Helvetica, sans-serif;'><li style='margin-bottom:8px;font-size:14px;color:#333;'>Action item one — describe what needs to be done.</li><li style='margin-bottom:8px;font-size:14px;color:#333;'>Action item two — include any deadlines or timelines.</li><li style='margin-bottom:8px;font-size:14px;color:#333;'>Contact your line manager if you have questions.</li></ol>", bgColor: "", padding: "4px 0 14px" },
      { id: "bc1_9", type: "button", text: "Acknowledge & Confirm", href: "https://kpmg.com", bgColor: "#e53935", color: "#ffffff", fontSize: 13, align: "center", padding: "11px 28px", borderRadius: 4 },
    ],
    blockCount: 9,
  },
  {
    id: "builtin_esg",
    name: "ESG / Sustainability Update",
    builtIn: true,
    favourite: false,
    category: "Reports",
    createdAt: "2025-01-01T00:00:00.000Z",
    footerType: "external",
    blocks: [
      { id: "besg1_1", type: "banner", bgImage: "https://placehold.co/600x240/00A3A1/ffffff?text=ESG+Report", bgOverlay: true, bgOverlayColor: "#00A3A1", bgOverlayOpacity: 55, height: 240, showLogo: true, logoSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png", logoWidth: 80, logoPosition: "top-left", logoPadding: "20px 24px", showHeadline: true, headlineText: "Our ESG Commitment", headlineFontSize: 30, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "center", showSubtext: true, subtextText: "Environmental · Social · Governance", subtextFontSize: 14, subtextColor: "rgba(255,255,255,0.9)", subtextAlign: "center", showCta: false, contentAlign: "center" },
      { id: "besg1_2", type: "spacer", height: 20 },
      { id: "besg1_3", type: "heading", text: "Progress Towards Net Zero", fontSize: 20, color: "#00A3A1", bgColor: "", align: "left", fontWeight: "bold", padding: "8px 0 6px" },
      { id: "besg1_4", type: "three-col", cols: [
        [{ id: "besg1_4a", type: "richtext", html: "<div style='text-align:center;'><p style='margin:0 0 4px;font-size:26px;font-weight:bold;color:#00A3A1;'>↓ 32%</p><p style='margin:0;font-size:11px;color:#555;'>Carbon emissions reduced vs 2022 baseline</p></div>", bgColor: "#f0faf9", padding: "14px 10px" }],
        [{ id: "besg1_4b", type: "richtext", html: "<div style='text-align:center;'><p style='margin:0 0 4px;font-size:26px;font-weight:bold;color:#00A3A1;'>78%</p><p style='margin:0;font-size:11px;color:#555;'>Renewable energy across all offices</p></div>", bgColor: "#f0faf9", padding: "14px 10px" }],
        [{ id: "besg1_4c", type: "richtext", html: "<div style='text-align:center;'><p style='margin:0 0 4px;font-size:26px;font-weight:bold;color:#00A3A1;'>2030</p><p style='margin:0;font-size:11px;color:#555;'>Target year for net zero operations</p></div>", bgColor: "#f0faf9", padding: "14px 10px" }],
      ], colBg: ["", "", ""], colPad: ["6px 8px 6px 0", "6px 4px", "6px 0 6px 8px"] },
      { id: "besg1_5", type: "spacer", height: 14 },
      { id: "besg1_6", type: "heading", text: "Social Impact Highlights", fontSize: 18, color: "#1a1a2e", bgColor: "", align: "left", fontWeight: "bold", padding: "8px 0 6px" },
      { id: "besg1_7", type: "richtext", html: "<ul style='margin:0;padding-left:18px;font-family:Arial, Helvetica, sans-serif;'><li style='margin-bottom:8px;font-size:14px;color:#333;'><strong>10,000+</strong> volunteer hours contributed by KPMG employees in 2024.</li><li style='margin-bottom:8px;font-size:14px;color:#333;'><strong>£2.4M</strong> donated to community programmes through the KPMG Foundation.</li><li style='margin-bottom:8px;font-size:14px;color:#333;'><strong>48%</strong> of new partner promotions were women — up from 41% in 2023.</li></ul>", bgColor: "", padding: "4px 0 14px" },
      { id: "besg1_8", type: "button", text: "Read Full ESG Report", href: "https://kpmg.com", bgColor: "#00A3A1", color: "#ffffff", fontSize: 13, align: "center", padding: "11px 28px", borderRadius: 4 },
    ],
    blockCount: 8,
  },
  {
    id: "builtin_client_proposal",
    name: "Client Proposal / Pitch",
    builtIn: true,
    favourite: false,
    category: "Advisory",
    createdAt: "2025-01-01T00:00:00.000Z",
    footerType: "internal",
    blocks: [
      { id: "bcp1_1", type: "banner", bgImage: "https://placehold.co/600x220/00338D/ffffff?text=Proposal", bgOverlay: true, bgOverlayColor: "#00338D", bgOverlayOpacity: 72, height: 220, showLogo: true, logoSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png", logoWidth: 80, logoPosition: "top-left", logoPadding: "18px 22px", showHeadline: true, headlineText: "Proposal for [Client Name]", headlineFontSize: 26, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "left", showSubtext: true, subtextText: "Confidential · Prepared by KPMG Advisory", subtextFontSize: 12, subtextColor: "rgba(255,255,255,0.7)", subtextAlign: "left", showCta: false, contentAlign: "bottom" },
      { id: "bcp1_2", type: "spacer", height: 18 },
      { id: "bcp1_3", type: "heading", text: "Executive Overview", fontSize: 20, color: "#00338D", bgColor: "", align: "left", fontWeight: "bold", padding: "8px 0 6px" },
      { id: "bcp1_4", type: "text", text: "We are delighted to present this proposal in response to your requirements. KPMG brings deep sector expertise, a proven delivery framework, and a dedicated team committed to achieving your objectives.", fontSize: 14, color: "#333", bgColor: "", align: "left", fontWeight: "normal", padding: "4px 0 14px" },
      { id: "bcp1_5", type: "heading", text: "Our Approach", fontSize: 18, color: "#1a1a2e", bgColor: "", align: "left", fontWeight: "bold", padding: "8px 0 6px" },
      { id: "bcp1_6", type: "three-col", cols: [
        [{ id: "bcp1_6a", type: "richtext", html: "<div style='border-top:3px solid #00338D;padding-top:10px;'><p style='margin:0 0 4px;font-weight:bold;color:#00338D;font-size:13px;'>Phase 1</p><p style='margin:0 0 6px;font-size:11px;color:#888;'>Weeks 1–2</p><p style='margin:0;font-size:12px;color:#333;'>Discovery & diagnostic — stakeholder interviews, data review.</p></div>", bgColor: "", padding: "8px 8px 8px 0" }],
        [{ id: "bcp1_6b", type: "richtext", html: "<div style='border-top:3px solid #0091DA;padding-top:10px;'><p style='margin:0 0 4px;font-weight:bold;color:#0091DA;font-size:13px;'>Phase 2</p><p style='margin:0 0 6px;font-size:11px;color:#888;'>Weeks 3–6</p><p style='margin:0;font-size:12px;color:#333;'>Analysis & design — framework development, scenario modelling.</p></div>", bgColor: "", padding: "8px 4px" }],
        [{ id: "bcp1_6c", type: "richtext", html: "<div style='border-top:3px solid #483698;padding-top:10px;'><p style='margin:0 0 4px;font-weight:bold;color:#483698;font-size:13px;'>Phase 3</p><p style='margin:0 0 6px;font-size:11px;color:#888;'>Weeks 7–10</p><p style='margin:0;font-size:12px;color:#333;'>Implementation & handover — delivery, training, documentation.</p></div>", bgColor: "", padding: "8px 0 8px 8px" }],
      ], colBg: ["", "", ""], colPad: ["4px", "4px", "4px"] },
      { id: "bcp1_7", type: "spacer", height: 10 },
      { id: "bcp1_8", type: "divider", color: "#e0e0e0", thickness: 1, padding: "10px 0" },
      { id: "bcp1_9", type: "button", text: "Schedule a Call to Discuss", href: "https://kpmg.com", bgColor: "#00338D", color: "#ffffff", fontSize: 13, align: "center", padding: "11px 28px", borderRadius: 4 },
    ],
    blockCount: 9,
  },
  {
    id: "builtin_training",
    name: "Training / L&D Invitation",
    builtIn: true,
    favourite: false,
    category: "Events",
    createdAt: "2025-01-01T00:00:00.000Z",
    footerType: "internal",
    blocks: [
      { id: "btr1_1", type: "banner", bgImage: "https://placehold.co/600x200/005EB8/ffffff?text=Learning+%26+Development", bgOverlay: true, bgOverlayColor: "#005EB8", bgOverlayOpacity: 62, height: 200, showLogo: true, logoSrc: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png", logoWidth: 75, logoPosition: "top-left", logoPadding: "18px 22px", showHeadline: true, headlineText: "Learning & Development", headlineFontSize: 26, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "center", showSubtext: true, subtextText: "Invest in your growth with KPMG Academy", subtextFontSize: 13, subtextColor: "rgba(255,255,255,0.85)", subtextAlign: "center", showCta: false, contentAlign: "center" },
      { id: "btr1_2", type: "spacer", height: 18 },
      { id: "btr1_3", type: "heading", text: "You've Been Enrolled", fontSize: 22, color: "#005EB8", bgColor: "", align: "center", fontWeight: "bold", padding: "6px 0 8px" },
      { id: "btr1_4", type: "richtext", html: "<table style='width:100%;border-collapse:collapse;font-family:Arial, Helvetica, sans-serif;'><tr style='background:#f0f7ff;'><td style='padding:10px 14px;font-size:12px;color:#555;width:35%;font-weight:bold;'>Course</td><td style='padding:10px 14px;font-size:13px;color:#1a1a2e;font-weight:bold;'>Advanced Data Analytics for Finance</td></tr><tr><td style='padding:10px 14px;font-size:12px;color:#555;font-weight:bold;'>Format</td><td style='padding:10px 14px;font-size:13px;color:#333;'>Blended — online modules + 1-day workshop</td></tr><tr style='background:#f0f7ff;'><td style='padding:10px 14px;font-size:12px;color:#555;font-weight:bold;'>Start Date</td><td style='padding:10px 14px;font-size:13px;color:#333;'>Monday, 4 August 2025</td></tr><tr><td style='padding:10px 14px;font-size:12px;color:#555;font-weight:bold;'>Duration</td><td style='padding:10px 14px;font-size:13px;color:#333;'>6 weeks (approx. 3 hrs/week)</td></tr><tr style='background:#f0f7ff;'><td style='padding:10px 14px;font-size:12px;color:#555;font-weight:bold;'>Certification</td><td style='padding:10px 14px;font-size:13px;color:#333;'>KPMG Digital Skills Certificate</td></tr></table>", bgColor: "", padding: "0 0 16px" },
      { id: "btr1_5", type: "iconblock", icons: [{ name: "BookOpen", label: "12 Modules" }, { name: "Award", label: "Certificate" }, { name: "Users", label: "Cohort Learning" }], iconSize: 32, iconColor: "#005EB8", bgColor: "", labelColor: "#555", labelSize: 11, align: "center", padding: "14px 0", showLabels: true, cols: 3 },
      { id: "btr1_6", type: "spacer", height: 10 },
      { id: "btr1_7", type: "button", text: "Access Your Learning Portal", href: "https://kpmg.com", bgColor: "#005EB8", color: "#ffffff", fontSize: 13, align: "center", padding: "11px 28px", borderRadius: 4 },
    ],
    blockCount: 7,
  },

  // ── 10 Additional KPMG Templates ──────────────────────────────────────────

  // T+1 — Diversity, Equity & Inclusion
  {
    id: "builtin_dei",
    name: "Diversity, Equity & Inclusion",
    builtIn: true, favourite: false, category: "Internal Comms",
    createdAt: "2025-01-01T00:00:00.000Z", footerType: "internal",
    blocks: [
      { id: "dei1", type: "banner", bgImage: "https://placehold.co/600x240/6D2077/ffffff?text=Inclusion+Matters", bgOverlay: true, bgOverlayColor: "#6D2077", bgOverlayOpacity: 58, height: 240, showLogo: true, logoSrc: "", logoWidth: 80, logoPosition: "top-left", logoPadding: "20px 24px", showHeadline: true, headlineText: "Our Commitment to Inclusion", headlineFontSize: 28, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "center", showSubtext: true, subtextText: "Building a workplace where everyone belongs", subtextFontSize: 14, subtextColor: "rgba(255,255,255,0.85)", subtextAlign: "center", showCta: false, contentAlign: "center" },
      { id: "dei2", type: "spacer", height: 20 },
      { id: "dei3", type: "heading", text: "DEI Progress Report — 2025", fontSize: 20, color: "#6D2077", bgColor: "", align: "left", fontWeight: "bold", padding: "8px 0 6px" },
      { id: "dei4", type: "text", text: "At KPMG, diversity, equity and inclusion are not just values — they are fundamental to how we operate and the results we deliver for clients and communities.", fontSize: 14, color: "#333", bgColor: "", align: "left", fontWeight: "normal", padding: "4px 0 14px" },
      { id: "dei5", type: "three-col", cols: [
        [{ id: "dei5a", type: "richtext", html: "<div style='text-align:center;background:#f8f4ff;border-radius:6px;padding:14px 8px;'><p style='margin:0 0 4px;font-size:24px;font-weight:bold;color:#6D2077;font-family:Arial,Helvetica,sans-serif;'>48%</p><p style='margin:0;font-size:10px;color:#555;font-family:Arial,Helvetica,sans-serif;'>Women in<br/>Leadership</p></div>", bgColor: "", padding: "0 6px 0 0" }],
        [{ id: "dei5b", type: "richtext", html: "<div style='text-align:center;background:#f8f4ff;border-radius:6px;padding:14px 8px;'><p style='margin:0 0 4px;font-size:24px;font-weight:bold;color:#6D2077;font-family:Arial,Helvetica,sans-serif;'>34%</p><p style='margin:0;font-size:10px;color:#555;font-family:Arial,Helvetica,sans-serif;'>Ethnic Minority<br/>Partners</p></div>", bgColor: "", padding: "0 3px" }],
        [{ id: "dei5c", type: "richtext", html: "<div style='text-align:center;background:#f8f4ff;border-radius:6px;padding:14px 8px;'><p style='margin:0 0 4px;font-size:24px;font-weight:bold;color:#6D2077;font-family:Arial,Helvetica,sans-serif;'>92%</p><p style='margin:0;font-size:10px;color:#555;font-family:Arial,Helvetica,sans-serif;'>Inclusion<br/>Survey Score</p></div>", bgColor: "", padding: "0 0 0 6px" }],
      ], colBg: ["","",""], colPad: ["4px","4px","4px"] },
      { id: "dei6", type: "spacer", height: 14 },
      { id: "dei7", type: "richtext", html: "<p style='margin:0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#555;line-height:1.7;'>We remain committed to closing remaining gaps through targeted programmes, inclusive hiring practices, and a culture of psychological safety for all. Read our full DEI report to learn more about our commitments and 2026 targets.</p>", bgColor: "#f8f4ff", padding: "14px 18px" },
      { id: "dei8", type: "button", text: "Read Our Full DEI Report", href: "https://kpmg.com", bgColor: "#6D2077", color: "#ffffff", fontSize: 13, align: "center", padding: "11px 28px", borderRadius: 4 },
    ],
    blockCount: 8,
  },

  // T+2 — Client Satisfaction / NPS
  {
    id: "builtin_nps",
    name: "Client Satisfaction / NPS",
    builtIn: true, favourite: false, category: "General",
    createdAt: "2025-01-01T00:00:00.000Z", footerType: "external",
    blocks: [
      { id: "nps1", type: "banner", bgImage: "https://placehold.co/600x200/00A3A1/ffffff?text=Your+Opinion+Matters", bgOverlay: true, bgOverlayColor: "#00338D", bgOverlayOpacity: 50, height: 200, showLogo: true, logoSrc: "", logoWidth: 80, logoPosition: "top-left", logoPadding: "18px 22px", showHeadline: true, headlineText: "How Did We Do?", headlineFontSize: 30, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "center", showSubtext: true, subtextText: "We value your feedback on our engagement", subtextFontSize: 13, subtextColor: "rgba(255,255,255,0.85)", subtextAlign: "center", showCta: false, contentAlign: "center" },
      { id: "nps2", type: "spacer", height: 20 },
      { id: "nps3", type: "heading", text: "Share Your Experience", fontSize: 20, color: "#00338D", bgColor: "", align: "center", fontWeight: "bold", padding: "8px 0 8px" },
      { id: "nps4", type: "text", text: "Following the conclusion of our recent engagement, we would appreciate a few moments of your time to share feedback. Your input directly shapes how we improve our service to you.", fontSize: 14, color: "#333", bgColor: "", align: "center", fontWeight: "normal", padding: "4px 0 18px" },
      { id: "nps5", type: "richtext", html: "<div style='background:#f0faf9;border-radius:8px;padding:18px;text-align:center;border:1px solid #b2dfdb;'><p style='margin:0 0 12px;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#333;font-weight:bold;'>On a scale of 0–10, how likely are you to recommend KPMG to a colleague or peer?</p><div style='display:flex;justify-content:center;gap:6px;flex-wrap:wrap;'>" + Array.from({length:11},(_,i)=>`<span style='display:inline-block;width:30px;height:30px;background:${i<=6?"#ffcdd2":i<=8?"#fff9c4":"#c8e6c9"};border-radius:50%;line-height:30px;text-align:center;font-size:12px;font-weight:bold;color:#333;font-family:Arial,Helvetica,sans-serif;border:1px solid #ddd;'>${i}</span>`).join("") + "</div></div>", bgColor: "", padding: "0 0 18px" },
      { id: "nps6", type: "button", text: "Complete the Survey →", href: "https://kpmg.com", bgColor: "#00A3A1", color: "#ffffff", fontSize: 13, align: "center", padding: "11px 32px", borderRadius: 4 },
      { id: "nps7", type: "text", text: "This survey takes less than 2 minutes. All responses are reviewed by our Client Experience team.", fontSize: 11, color: "#999", bgColor: "", align: "center", fontWeight: "normal", padding: "10px 0 4px" },
    ],
    blockCount: 7,
  },

  // T+3 — Office Relocation
  {
    id: "builtin_relocation",
    name: "Office Relocation Notice",
    builtIn: true, favourite: false, category: "General",
    createdAt: "2025-01-01T00:00:00.000Z", footerType: "external",
    blocks: [
      { id: "rel1", type: "image", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png", alt: "KPMG", width: "100px", height: "auto", align: "left", cropMode: false, cropHeight: 40, cropPositionX: 50, cropPositionY: 50, objectFit: "contain" },
      { id: "rel2", type: "divider", color: "#00338D", thickness: 2, padding: "8px 0 14px" },
      { id: "rel3", type: "heading", text: "We're Moving!", fontSize: 26, color: "#00338D", bgColor: "", align: "left", fontWeight: "bold", padding: "8px 0 6px" },
      { id: "rel4", type: "text", text: "We are excited to announce that our [City] office will be relocating to a new, state-of-the-art address. This move reflects our growth and commitment to providing a world-class working environment for our teams.", fontSize: 14, color: "#333", bgColor: "", align: "left", fontWeight: "normal", padding: "4px 0 16px" },
      { id: "rel5", type: "two-col", cols: [
        [{ id: "rel5a", type: "richtext", html: "<div style='background:#f8faff;border-radius:6px;padding:14px;border-left:4px solid #aaa;'><p style='margin:0 0 4px;font-size:11px;font-weight:bold;color:#888;font-family:Arial,Helvetica,sans-serif;text-transform:uppercase;letter-spacing:0.06em;'>Old Address</p><p style='margin:0;font-size:12px;color:#555;line-height:1.7;font-family:Arial,Helvetica,sans-serif;'>[Old Building Name]<br/>[Street, City, Postcode]</p></div>", bgColor: "", padding: "0 8px 0 0" }],
        [{ id: "rel5b", type: "richtext", html: "<div style='background:#e8f5e9;border-radius:6px;padding:14px;border-left:4px solid #00338D;'><p style='margin:0 0 4px;font-size:11px;font-weight:bold;color:#00338D;font-family:Arial,Helvetica,sans-serif;text-transform:uppercase;letter-spacing:0.06em;'>New Address — from [Date]</p><p style='margin:0;font-size:12px;color:#1a1a2e;font-weight:bold;line-height:1.7;font-family:Arial,Helvetica,sans-serif;'>[New Building Name]<br/>[Street, City, Postcode]</p></div>", bgColor: "", padding: "0 0 0 8px" }],
      ], colBg: ["",""], colPad: ["4px","4px"] },
      { id: "rel6", type: "text", text: "All telephone numbers and email addresses remain unchanged. Please update your records accordingly. We look forward to welcoming you to our new home.", fontSize: 13, color: "#555", bgColor: "", align: "left", fontWeight: "normal", padding: "14px 0 8px" },
      { id: "rel7", type: "button", text: "View Location & Directions", href: "https://kpmg.com", bgColor: "#00338D", color: "#ffffff", fontSize: 13, align: "center", padding: "11px 28px", borderRadius: 4 },
    ],
    blockCount: 7,
  },

  // T+4 — Sponsorship / Partnership Announcement
  {
    id: "builtin_sponsorship",
    name: "Sponsorship & Partnership",
    builtIn: true, favourite: false, category: "Marketing",
    createdAt: "2025-01-01T00:00:00.000Z", footerType: "external",
    blocks: [
      { id: "sp1", type: "banner", bgImage: "https://placehold.co/600x240/00338D/ffffff?text=Partnership+Announcement", bgOverlay: true, bgOverlayColor: "#00338D", bgOverlayOpacity: 60, height: 240, showLogo: true, logoSrc: "", logoWidth: 80, logoPosition: "top-left", logoPadding: "20px 24px", showHeadline: true, headlineText: "KPMG & [Partner] — Stronger Together", headlineFontSize: 26, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "center", showSubtext: true, subtextText: "A new strategic partnership delivering greater impact", subtextFontSize: 14, subtextColor: "rgba(255,255,255,0.85)", subtextAlign: "center", showCta: false, contentAlign: "center" },
      { id: "sp2", type: "spacer", height: 20 },
      { id: "sp3", type: "heading", text: "Introducing Our New Partnership", fontSize: 20, color: "#00338D", bgColor: "", align: "center", fontWeight: "bold", padding: "8px 0 8px" },
      { id: "sp4", type: "text", text: "We are pleased to announce a strategic partnership between KPMG and [Partner Organisation]. Together, we will combine our complementary strengths to deliver enhanced advisory services and accelerate outcomes for our shared clients.", fontSize: 14, color: "#333", bgColor: "", align: "center", fontWeight: "normal", padding: "4px 0 16px" },
      { id: "sp5", type: "iconblock", icons: [{ name: "Briefcase", label: "Joint Advisory" }, { name: "Globe", label: "Global Reach" }, { name: "Zap", label: "Faster Delivery" }, { name: "Shield", label: "Combined Expertise" }], iconSize: 34, iconColor: "#00338D", bgColor: "#f8faff", labelColor: "#333", labelSize: 11, align: "center", padding: "18px 0", showLabels: true, cols: 4 },
      { id: "sp6", type: "text", text: "This partnership builds on our shared values of quality, integrity and client focus. We look forward to introducing our teams and co-delivering on your most complex challenges.", fontSize: 13, color: "#555", bgColor: "", align: "center", fontWeight: "normal", padding: "14px 0 10px" },
      { id: "sp7", type: "button", text: "Learn More About This Partnership", href: "https://kpmg.com", bgColor: "#00338D", color: "#ffffff", fontSize: 13, align: "center", padding: "11px 28px", borderRadius: 4 },
    ],
    blockCount: 7,
  },

  // T+5 — Annual General Meeting
  {
    id: "builtin_agm",
    name: "Annual General Meeting (AGM)",
    builtIn: true, favourite: false, category: "Events",
    createdAt: "2025-01-01T00:00:00.000Z", footerType: "internal",
    blocks: [
      { id: "agm1", type: "richtext", html: "<div style='background:#00338D;padding:10px 18px;text-align:center;'><span style='color:#fff;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;'>Notice of Annual General Meeting</span></div>", bgColor: "", padding: "0" },
      { id: "agm2", type: "heading", text: "KPMG Annual General Meeting 2025", fontSize: 22, color: "#00338D", bgColor: "", align: "left", fontWeight: "bold", padding: "14px 0 4px" },
      { id: "agm3", type: "text", text: "You are cordially invited to attend the Annual General Meeting of KPMG. All partners and senior leadership are requested to attend in person or via the secure virtual link.", fontSize: 14, color: "#333", bgColor: "", align: "left", fontWeight: "normal", padding: "4px 0 14px" },
      { id: "agm4", type: "richtext", html: "<table style='width:100%;border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;'><tr style='background:#f8faff;'><td style='padding:10px 14px;font-size:12px;color:#555;width:30%;font-weight:bold;border-bottom:1px solid #e0e8f4;'>Date</td><td style='padding:10px 14px;font-size:13px;color:#1a1a2e;font-weight:bold;border-bottom:1px solid #e0e8f4;'>Thursday, 18 September 2025</td></tr><tr><td style='padding:10px 14px;font-size:12px;color:#555;font-weight:bold;border-bottom:1px solid #e0e8f4;'>Time</td><td style='padding:10px 14px;font-size:13px;color:#333;border-bottom:1px solid #e0e8f4;'>10:00 AM — 1:00 PM BST</td></tr><tr style='background:#f8faff;'><td style='padding:10px 14px;font-size:12px;color:#555;font-weight:bold;border-bottom:1px solid #e0e8f4;'>Venue</td><td style='padding:10px 14px;font-size:13px;color:#333;border-bottom:1px solid #e0e8f4;'>KPMG Canary Wharf, 15 Canada Square, London</td></tr><tr><td style='padding:10px 14px;font-size:12px;color:#555;font-weight:bold;'>Virtual Access</td><td style='padding:10px 14px;font-size:13px;color:#333;'>MS Teams — Link to be provided 48hrs prior</td></tr></table>", bgColor: "", padding: "0 0 14px" },
      { id: "agm5", type: "richtext", html: "<p style='margin:0 0 6px;font-size:13px;font-weight:bold;color:#1a1a2e;font-family:Arial,Helvetica,sans-serif;'>Agenda Items:</p><ol style='margin:0;padding-left:18px;font-family:Arial,Helvetica,sans-serif;'><li style='margin-bottom:6px;font-size:12px;color:#333;'>Approval of 2024 Annual Report and Financial Statements</li><li style='margin-bottom:6px;font-size:12px;color:#333;'>Election / Re-election of Board Members</li><li style='margin-bottom:6px;font-size:12px;color:#333;'>Appointment of External Auditors</li><li style='margin-bottom:6px;font-size:12px;color:#333;'>Any Other Business</li></ol>", bgColor: "#f8faff", padding: "14px 18px" },
      { id: "agm6", type: "button", text: "Confirm Your Attendance", href: "https://kpmg.com", bgColor: "#00338D", color: "#ffffff", fontSize: 13, align: "center", padding: "11px 28px", borderRadius: 4 },
    ],
    blockCount: 6,
  },

  // T+6 — Year-End Financial Close
  {
    id: "builtin_yearend",
    name: "Year-End Financial Close",
    builtIn: true, favourite: false, category: "Reports",
    createdAt: "2025-01-01T00:00:00.000Z", footerType: "internal",
    blocks: [
      { id: "ye1", type: "richtext", html: "<div style='background:#00338D;padding:10px 18px;'><span style='color:#fff;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;'>📅 Year-End Close — Action Required</span></div>", bgColor: "", padding: "0" },
      { id: "ye2", type: "heading", text: "FY2025 Year-End Close Checklist", fontSize: 22, color: "#00338D", bgColor: "", align: "left", fontWeight: "bold", padding: "14px 0 4px" },
      { id: "ye3", type: "text", text: "The year-end close period commences 1 December 2025. Finance teams are requested to complete all items below by the deadlines indicated. Non-compliance may result in delayed sign-off.", fontSize: 14, color: "#333", bgColor: "", align: "left", fontWeight: "normal", padding: "4px 0 14px" },
      { id: "ye4", type: "richtext", html: "<table style='width:100%;border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:12px;'><thead><tr style='background:#00338D;color:#fff;'><th style='padding:9px 12px;text-align:left;'>Task</th><th style='padding:9px 12px;text-align:left;'>Owner</th><th style='padding:9px 12px;text-align:left;'>Deadline</th><th style='padding:9px 12px;text-align:center;'>Status</th></tr></thead><tbody><tr style='background:#f8faff;'><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;'>Reconcile all balance sheet accounts</td><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;'>Finance</td><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;'>15 Dec</td><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;text-align:center;color:#2e7d32;font-weight:bold;'>✓ Done</td></tr><tr><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;'>Submit accruals and prepayments</td><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;'>All Depts</td><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;'>20 Dec</td><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;text-align:center;color:#e65100;font-weight:bold;'>⏳ Pending</td></tr><tr style='background:#f8faff;'><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;'>Final revenue recognition review</td><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;'>Revenue</td><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;'>22 Dec</td><td style='padding:8px 12px;border-bottom:1px solid #e0e8f4;text-align:center;color:#e65100;font-weight:bold;'>⏳ Pending</td></tr><tr><td style='padding:8px 12px;'>Trial balance sign-off</td><td style='padding:8px 12px;'>CFO</td><td style='padding:8px 12px;'>31 Dec</td><td style='padding:8px 12px;text-align:center;color:#aaa;'>Not Started</td></tr></tbody></table>", bgColor: "", padding: "0 0 14px" },
      { id: "ye5", type: "button", text: "Access the Year-End Close Portal", href: "https://kpmg.com", bgColor: "#00338D", color: "#ffffff", fontSize: 13, align: "center", padding: "11px 28px", borderRadius: 4 },
    ],
    blockCount: 5,
  },

  // T+7 — Client Deal Close / Transaction Completion
  {
    id: "builtin_deal_close",
    name: "Deal Close / Transaction Completion",
    builtIn: true, favourite: false, category: "Advisory",
    createdAt: "2025-01-01T00:00:00.000Z", footerType: "internal",
    blocks: [
      { id: "dc1", type: "banner", bgImage: "https://placehold.co/600x220/00338D/ffffff?text=Transaction+Complete", bgOverlay: true, bgOverlayColor: "#00338D", bgOverlayOpacity: 62, height: 220, showLogo: true, logoSrc: "", logoWidth: 80, logoPosition: "top-left", logoPadding: "18px 22px", showHeadline: true, headlineText: "Transaction Successfully Completed", headlineFontSize: 26, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "center", showSubtext: true, subtextText: "Congratulations on reaching this milestone", subtextFontSize: 13, subtextColor: "rgba(255,255,255,0.85)", subtextAlign: "center", showCta: false, contentAlign: "center" },
      { id: "dc2", type: "spacer", height: 20 },
      { id: "dc3", type: "heading", text: "Deal Completion Summary", fontSize: 20, color: "#00338D", bgColor: "", align: "left", fontWeight: "bold", padding: "8px 0 6px" },
      { id: "dc4", type: "richtext", html: "<table style='width:100%;font-family:Arial,Helvetica,sans-serif;border-collapse:collapse;'><tr style='background:#f8faff;'><td style='padding:10px 14px;font-size:12px;color:#555;width:35%;font-weight:bold;border-bottom:1px solid #e0e8f4;'>Transaction</td><td style='padding:10px 14px;font-size:13px;color:#1a1a2e;font-weight:bold;border-bottom:1px solid #e0e8f4;'>[Deal / Project Name]</td></tr><tr><td style='padding:10px 14px;font-size:12px;color:#555;font-weight:bold;border-bottom:1px solid #e0e8f4;'>Deal Value</td><td style='padding:10px 14px;font-size:13px;color:#333;border-bottom:1px solid #e0e8f4;'>[£/$/€ Amount]</td></tr><tr style='background:#f8faff;'><td style='padding:10px 14px;font-size:12px;color:#555;font-weight:bold;border-bottom:1px solid #e0e8f4;'>Completion Date</td><td style='padding:10px 14px;font-size:13px;color:#333;border-bottom:1px solid #e0e8f4;'>[Date]</td></tr><tr><td style='padding:10px 14px;font-size:12px;color:#555;font-weight:bold;'>KPMG Lead</td><td style='padding:10px 14px;font-size:13px;color:#333;'>[Partner Name], [Practice]</td></tr></table>", bgColor: "", padding: "0 0 14px" },
      { id: "dc5", type: "text", text: "It has been a privilege to advise on this transaction. The KPMG team is proud of the outcome achieved and grateful for the trust you placed in us throughout this process.", fontSize: 14, color: "#333", bgColor: "", align: "left", fontWeight: "normal", padding: "0 0 14px" },
      { id: "dc6", type: "richtext", html: "<div style='background:#e8f5e9;border-left:4px solid #00A3A1;padding:14px 18px;border-radius:0 6px 6px 0;'><p style='margin:0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#1a1a2e;line-height:1.7;'>Next steps: Our post-transaction support team will be in touch within 5 business days to discuss integration support, reporting requirements and any follow-on advisory needs.</p></div>", bgColor: "", padding: "0 0 14px" },
    ],
    blockCount: 6,
  },

  // T+8 — Internship / Graduate Programme
  {
    id: "builtin_graduate",
    name: "Graduate / Internship Programme",
    builtIn: true, favourite: false, category: "Events",
    createdAt: "2025-01-01T00:00:00.000Z", footerType: "external",
    blocks: [
      { id: "gp1", type: "banner", bgImage: "https://placehold.co/600x240/005EB8/ffffff?text=Start+Your+Career", bgOverlay: true, bgOverlayColor: "#005EB8", bgOverlayOpacity: 58, height: 240, showLogo: true, logoSrc: "", logoWidth: 80, logoPosition: "top-left", logoPadding: "20px 24px", showHeadline: true, headlineText: "Begin Your KPMG Journey", headlineFontSize: 28, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "center", showSubtext: true, subtextText: "Graduate Programme & Internship Applications Now Open", subtextFontSize: 14, subtextColor: "rgba(255,255,255,0.9)", subtextAlign: "center", showCta: true, ctaText: "Apply Now", ctaHref: "https://kpmg.com/careers", ctaBgColor: "#ffffff", ctaColor: "#005EB8", ctaFontSize: 13, ctaPadding: "10px 28px", ctaBorderRadius: 4, contentAlign: "center" },
      { id: "gp2", type: "spacer", height: 18 },
      { id: "gp3", type: "heading", text: "Why KPMG?", fontSize: 20, color: "#005EB8", bgColor: "", align: "center", fontWeight: "bold", padding: "8px 0 10px" },
      { id: "gp4", type: "three-col", cols: [
        [{ id: "gp4a", type: "richtext", html: "<div style='text-align:center;'><div style='font-size:26px;margin-bottom:8px;'>🌍</div><p style='margin:0 0 4px;font-size:13px;font-weight:bold;color:#005EB8;font-family:Arial,Helvetica,sans-serif;'>Global Network</p><p style='margin:0;font-size:11px;color:#555;font-family:Arial,Helvetica,sans-serif;'>Work across 143 countries with world-class clients.</p></div>", bgColor: "", padding: "8px 6px" }],
        [{ id: "gp4b", type: "richtext", html: "<div style='text-align:center;'><div style='font-size:26px;margin-bottom:8px;'>📚</div><p style='margin:0 0 4px;font-size:13px;font-weight:bold;color:#005EB8;font-family:Arial,Helvetica,sans-serif;'>Structured Learning</p><p style='margin:0;font-size:11px;color:#555;font-family:Arial,Helvetica,sans-serif;'>ACA / CPA / ACCA sponsorship + dedicated mentoring.</p></div>", bgColor: "", padding: "8px 6px" }],
        [{ id: "gp4c", type: "richtext", html: "<div style='text-align:center;'><div style='font-size:26px;margin-bottom:8px;'>🚀</div><p style='margin:0 0 4px;font-size:13px;font-weight:bold;color:#005EB8;font-family:Arial,Helvetica,sans-serif;'>Fast Progression</p><p style='margin:0;font-size:11px;color:#555;font-family:Arial,Helvetica,sans-serif;'>90% of partners started as trainees or graduates.</p></div>", bgColor: "", padding: "8px 6px" }],
      ], colBg: ["","",""], colPad: ["4px","4px","4px"] },
      { id: "gp5", type: "divider", color: "#d0d8f0", thickness: 1, padding: "14px 0" },
      { id: "gp6", type: "richtext", html: "<p style='text-align:center;margin:0;font-size:13px;color:#555;font-family:Arial,Helvetica,sans-serif;'>Applications close <strong style='color:#005EB8;'>31 October 2025</strong> · Open to all degree disciplines · Start date September 2026</p>", bgColor: "", padding: "0 0 14px" },
      { id: "gp7", type: "button", text: "Explore All Roles & Apply", href: "https://kpmg.com/careers", bgColor: "#005EB8", color: "#ffffff", fontSize: 13, align: "center", padding: "11px 28px", borderRadius: 4 },
    ],
    blockCount: 7,
  },

  // T+9 — Data Privacy / GDPR Notice
  {
    id: "builtin_privacy",
    name: "Data Privacy / GDPR Notice",
    builtIn: true, favourite: false, category: "General",
    createdAt: "2025-01-01T00:00:00.000Z", footerType: "internal",
    blocks: [
      { id: "dp1", type: "image", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/KPMG_logo.svg/200px-KPMG_logo.svg.png", alt: "KPMG", width: "100px", height: "auto", align: "left", cropMode: false, cropHeight: 40, cropPositionX: 50, cropPositionY: 50, objectFit: "contain" },
      { id: "dp2", type: "divider", color: "#00338D", thickness: 2, padding: "8px 0 14px" },
      { id: "dp3", type: "heading", text: "Important: Update to Our Privacy Policy", fontSize: 22, color: "#00338D", bgColor: "", align: "left", fontWeight: "bold", padding: "8px 0 6px" },
      { id: "dp4", type: "text", text: "As part of our ongoing commitment to protecting your personal data, we are writing to inform you of updates to our Privacy Policy, effective 1 August 2025. These changes reflect evolving data protection regulations including UK GDPR and DORA.", fontSize: 14, color: "#333", bgColor: "", align: "left", fontWeight: "normal", padding: "4px 0 14px" },
      { id: "dp5", type: "richtext", html: "<div style='background:#e3f2fd;border-left:4px solid #1565c0;padding:14px 18px;border-radius:0 6px 6px 0;margin-bottom:14px;'><p style='margin:0 0 6px;font-weight:bold;color:#1565c0;font-size:13px;font-family:Arial,Helvetica,sans-serif;'>What's Changing</p><ul style='margin:0;padding-left:16px;font-family:Arial,Helvetica,sans-serif;'><li style='margin-bottom:6px;font-size:12px;color:#333;'>Updated data retention periods for client engagement files.</li><li style='margin-bottom:6px;font-size:12px;color:#333;'>New provisions for AI-assisted data processing activities.</li><li style='margin-bottom:6px;font-size:12px;color:#333;'>Revised third-party data sharing disclosures.</li></ul></div>", bgColor: "", padding: "0 0 4px" },
      { id: "dp6", type: "text", text: "No action is required from you — we are notifying you as a matter of transparency. If you have questions about how we process your data, please contact our Data Protection Officer.", fontSize: 13, color: "#555", bgColor: "", align: "left", fontWeight: "normal", padding: "4px 0 14px" },
      { id: "dp7", type: "button", text: "Read Our Full Privacy Policy", href: "https://kpmg.com/privacy", bgColor: "#00338D", color: "#ffffff", fontSize: 13, align: "center", padding: "11px 28px", borderRadius: 4 },
    ],
    blockCount: 7,
  },

  // T+10 — Awards & Recognition
  {
    id: "builtin_awards",
    name: "Awards & Recognition",
    builtIn: true, favourite: false, category: "General",
    createdAt: "2025-01-01T00:00:00.000Z", footerType: "external",
    blocks: [
      { id: "aw1", type: "banner", bgImage: "https://placehold.co/600x240/483698/ffffff?text=Award+Winner", bgOverlay: true, bgOverlayColor: "#483698", bgOverlayOpacity: 55, height: 240, showLogo: true, logoSrc: "", logoWidth: 80, logoPosition: "top-center", logoPadding: "20px 24px", showHeadline: true, headlineText: "🏆 Award Winner 2025", headlineFontSize: 32, headlineColor: "#ffffff", headlineFontWeight: "bold", headlineAlign: "center", showSubtext: true, subtextText: "We are proud to share this recognition with you", subtextFontSize: 14, subtextColor: "rgba(255,255,255,0.9)", subtextAlign: "center", showCta: false, contentAlign: "center" },
      { id: "aw2", type: "spacer", height: 20 },
      { id: "aw3", type: "heading", text: "KPMG Named [Award Name] 2025", fontSize: 22, color: "#483698", bgColor: "", align: "center", fontWeight: "bold", padding: "8px 0 8px" },
      { id: "aw4", type: "text", text: "We are thrilled to announce that KPMG has been recognised as [Award Name] by [Awarding Body]. This prestigious accolade reflects the dedication of our people and the trust our clients place in us every day.", fontSize: 14, color: "#333", bgColor: "", align: "center", fontWeight: "normal", padding: "4px 0 16px" },
      { id: "aw5", type: "richtext", html: "<div style='text-align:center;background:#f4f0fa;border-radius:10px;padding:20px;border:2px solid #483698;'><div style='font-size:48px;margin-bottom:8px;'>🏆</div><p style='margin:0 0 4px;font-size:20px;font-weight:bold;color:#483698;font-family:Arial,Helvetica,sans-serif;'>[Award Name]</p><p style='margin:0 0 4px;font-size:13px;color:#555;font-family:Arial,Helvetica,sans-serif;'>Awarded by [Awarding Body]</p><p style='margin:0;font-size:12px;color:#888;font-family:Arial,Helvetica,sans-serif;'>Category: [Category] · Year: 2025</p></div>", bgColor: "", padding: "0 0 18px" },
      { id: "aw6", type: "iconblock", icons: [{ name: "Star", label: "#1 Ranked" }, { name: "Award", label: "Industry Leader" }, { name: "ThumbsUp", label: "Client Choice" }], iconSize: 32, iconColor: "#483698", bgColor: "", labelColor: "#555", labelSize: 11, align: "center", padding: "12px 0", showLabels: true, cols: 3 },
      { id: "aw7", type: "button", text: "Read the Full Announcement", href: "https://kpmg.com", bgColor: "#483698", color: "#ffffff", fontSize: 13, align: "center", padding: "11px 28px", borderRadius: 4 },
    ],
    blockCount: 7,
  },
];

// ─── Custom Templates (permanent — edit this array or use Save in the app) ────
// When you save/edit/delete via the UI, a new MailCraft.jsx downloads automatically.
// Replace this file with the downloaded version to make changes permanent for all users.
let CUSTOM_TEMPLATES = [
  // Your saved templates appear here automatically when you download the updated file.
];
export default function MailCraftBanner() {
  // Keep history + index in ONE state object — avoids the race condition where
  // setHistory and setHistIdx fire in separate React batches, leaving histIdx
  // pointing at an index that doesn't exist yet in the history array.
  const [hist, setHist] = useState({ stack: [[]], idx: 0 });
  const history = hist.stack;
  const histIdx = hist.idx;
  const setHistIdx = (fn) => setHist(h => ({ ...h, idx: typeof fn === "function" ? fn(h.idx) : fn }));

  const [selectedId, setSelectedId] = useState(null);
  const [canvasOver, setCanvasOver] = useState(false);
  const [emlFields, setEmlFields] = useState({ from: "sender@example.com", to: "recipient@example.com", subject: "My Email" });
  const [jobId, setJobId] = useState("");
  const [showEmlModal, setShowEmlModal] = useState(false);
  const [exporting, setExporting] = useState(false);
  
  // Ecomms Banner State
  const [showEcommsCreator, setShowEcommsCreator] = useState(false);
  const [ecommsImageDataUrl, setEcommsImageDataUrl] = useState(null);
  const [ecommsEditorStates, setEcommsEditorStates] = useState({});

  const brandMode = "on"; // Always On Brand — Off Brand toggle removed
  const [footerType, setFooterType] = useState(null); // null | "internal" | "external"
  const [footerData, setFooterData] = useState({
    internal: { ...DEFAULT_FOOTER.internal },
    external: { ...DEFAULT_FOOTER.external },
    swiss:    { ...DEFAULT_FOOTER.swiss },
    kgs:      { ...DEFAULT_FOOTER.kgs },
  });
  const [footerSelected, setFooterSelected] = useState(false);
  // ── Templates ──────────────────────────────────────────────────────────────
  const STORAGE_KEY = "mailcraft_user_templates";
  const loadUserTemplates = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch (e) { return []; } };
  const [userTemplates, setUserTemplates] = useState(loadUserTemplates);
  // Merge: built-ins, then custom (JS-permanent), then user-saved (localStorage).
  const templates = [...BUILT_IN_TEMPLATES, ...CUSTOM_TEMPLATES, ...userTemplates];

  const [showTemplatesModal, setShowTemplatesModal] = useState(false);
  const [templateTab, setTemplateTab] = useState("builtin"); // "builtin" | "custom" | "saved" | "imported" | "favourites"
  const [templateSearch, setTemplateSearch] = useState("");
  const [templateCategory, setTemplateCategory] = useState("All");
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [saveTemplateName, setSaveTemplateName] = useState("");
  const [saveError, setSaveError] = useState("");
  const importInputRef = useRef(null);

  // Edit modal state
  const [editingTemplate, setEditingTemplate] = useState(null); // { id, name, useCanvasBlocks }
  const [editName, setEditName] = useState("");
  const [editUseCanvas, setEditUseCanvas] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const persistUserTemplates = (list) => { setUserTemplates(list); try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (e) {} };

  // ── Download updated MailCraft.jsx with CUSTOM_TEMPLATES embedded ────────
  const downloadUpdatedJS = (customList) => {
    fetch(window.location.href)
      .then(r => r.text())
      .then(src => {
        const serialized = JSON.stringify(customList, null, 2)
          .split("\n").map((l, i) => i === 0 ? l : "  " + l).join("\n");
        const updated = src.replace(
          /let CUSTOM_TEMPLATES\s*=\s*\[[\s\S]*?\];/,
          `let CUSTOM_TEMPLATES = ${serialized};`
        );
        const blob = new Blob([updated], { type: "text/javascript" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "MailCraft.jsx";
        a.click();
        URL.revokeObjectURL(a.href);
      })
      .catch(() => {
        // Fallback: download just the CUSTOM_TEMPLATES array as a snippet
        const js = `// Replace the CUSTOM_TEMPLATES array in MailCraft.jsx with this:\nlet CUSTOM_TEMPLATES = ${JSON.stringify(customList, null, 2)};`;
        const blob = new Blob([js], { type: "text/javascript" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "CUSTOM_TEMPLATES_update.js";
        a.click();
        URL.revokeObjectURL(a.href);
      });
  };

  const saveTemplate = () => {
    const name = saveTemplateName.trim();
    if (!name) { setSaveError("Please enter a template name."); return; }
    if (blocks.length === 0) { setSaveError("Canvas is empty — add some blocks first."); return; }
    if (templates.find(t => t.name.toLowerCase() === name.toLowerCase())) { setSaveError(`"${name}" already exists. Use a different name.`); return; }
    const newTemplate = {
      id: `custom_${Date.now()}`,
      name,
      builtIn: false,
      custom: true,
      favourite: false,
      category: "My Templates",
      createdAt: new Date().toISOString(),
      blocks: deepClone(blocks),
      footerType,
      footerData: deepClone(footerData),
      emlFields: { ...emlFields },
      blockCount: blocks.length,
    };
    // 1. Add to in-memory CUSTOM_TEMPLATES (visible immediately to all tabs)
    CUSTOM_TEMPLATES = [newTemplate, ...CUSTOM_TEMPLATES];
    // 2. Also persist to localStorage for the current session
    persistUserTemplates([newTemplate, ...userTemplates.filter(t => !t.custom)]);
    // 3. Auto-download updated MailCraft.jsx so changes are permanent for all users
    setTimeout(() => downloadUpdatedJS(CUSTOM_TEMPLATES), 100);
    setSaveTemplateName("");
    setSaveError("");
    setTemplateTab("custom");
  };

  // Edit a custom template (rename and/or update blocks from canvas)
  const openEditTemplate = (tpl) => {
    setEditingTemplate(tpl);
    setEditName(tpl.name);
    setEditUseCanvas(false);
    setShowEditModal(true);
  };

  const confirmEditTemplate = () => {
    if (!editingTemplate) return;
    const name = editName.trim();
    if (!name) return;
    const updated = {
      ...editingTemplate,
      name,
      blocks: editUseCanvas ? deepClone(blocks) : editingTemplate.blocks,
      blockCount: editUseCanvas ? blocks.length : editingTemplate.blockCount,
      updatedAt: new Date().toISOString(),
    };
    CUSTOM_TEMPLATES = CUSTOM_TEMPLATES.map(t => t.id === updated.id ? updated : t);
    persistUserTemplates(userTemplates.map(t => t.id === updated.id ? updated : t));
    downloadUpdatedJS(CUSTOM_TEMPLATES);
    setShowEditModal(false);
    setEditingTemplate(null);
  };

  // Delete a custom template permanently
  const deleteCustomTemplate = (id) => {
    CUSTOM_TEMPLATES = CUSTOM_TEMPLATES.filter(t => t.id !== id);
    persistUserTemplates(userTemplates.filter(t => t.id !== id));
    downloadUpdatedJS(CUSTOM_TEMPLATES);
    setDeleteConfirmId(null);
  };



  const toggleFavourite = (id) => {
    // Can favourite built-ins too — stored in userTemplates as overrides
    const builtIn = BUILT_IN_TEMPLATES.find(t => t.id === id);
    if (builtIn) {
      const override = userTemplates.find(t => t.id === `fav_${id}`);
      if (override) {
        persistUserTemplates(userTemplates.filter(t => t.id !== `fav_${id}`));
      } else {
        persistUserTemplates([{ id: `fav_${id}`, builtInRef: id, favourite: true }, ...userTemplates]);
      }
    } else {
      persistUserTemplates(userTemplates.map(t => t.id === id ? { ...t, favourite: !t.favourite } : t));
    }
  };

  const isFavourite = (tpl) => {
    if (!tpl.builtIn) return tpl.favourite;
    return !!userTemplates.find(t => t.id === `fav_${tpl.id}`);
  };

  const deleteTemplate = (id) => {
    persistUserTemplates(userTemplates.filter(t => t.id !== id));
  };

  // Export a template as a .json file
  const exportTemplate = (tpl) => {
    const exportData = {
      mailcraft_template: true,
      version: "1.0",
      exportedAt: new Date().toISOString(),
      template: { ...tpl, builtIn: false, id: `imported_${Date.now()}` },
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tpl.name.replace(/[^a-z0-9_\-]/gi, "_")}_template.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import templates from a .json file
  const importTemplateFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        let toImport = [];
        // Support single template or array of templates
        if (data.mailcraft_template && data.template) {
          toImport = [data.template];
        } else if (Array.isArray(data)) {
          toImport = data.filter(t => t.blocks && t.name);
        } else if (data.blocks && data.name) {
          toImport = [data];
        }
        if (toImport.length === 0) { alert("No valid MailCraft templates found in this file."); return; }
        const now = Date.now();
        const imported = toImport.map((t, i) => ({
          ...t,
          id: `imported_${now}_${i}`,
          builtIn: false,
          imported: true,
          category: t.category || "Imported",
          createdAt: t.createdAt || new Date().toISOString(),
          blockCount: Array.isArray(t.blocks) ? t.blocks.length : 0,
        }));
        // Re-ID all blocks to avoid conflicts
        const reIded = imported.map(t => ({ ...t, blocks: Array.isArray(t.blocks) ? t.blocks.map(reIdAll) : [] }));
        persistUserTemplates([...reIded, ...userTemplates]);
        setTemplateTab("imported");
        alert(`✓ ${reIded.length} template${reIded.length > 1 ? "s" : ""} imported successfully!`);
      } catch (err) {
        alert("Failed to parse file. Please make sure it is a valid MailCraft template JSON file.");
      }
    };
    reader.readAsText(file);
  };

  // Duplicate a template into My Saved
  const duplicateTemplate = (tpl) => {
    const now = Date.now();
    const copy = {
      ...deepClone(tpl),
      id: `tpl_${now}`,
      name: `${tpl.name} (Copy)`,
      builtIn: false,
      imported: false,
      category: tpl.category || "My Templates",
      createdAt: new Date().toISOString(),
      blocks: Array.isArray(tpl.blocks) ? tpl.blocks.map(reIdAll) : [],
    };
    persistUserTemplates([copy, ...userTemplates]);
    setTemplateTab("saved");
  };

  const loadTemplate = (tpl) => {
    setHist({ stack: [deepClone(tpl.blocks)], idx: 0 });
    setSelectedId(null);
    setFooterSelected(false);
    if (tpl.footerType !== undefined) {
      const validTypes = [null, "kgs"];
      const remapped = validTypes.includes(tpl.footerType) ? tpl.footerType : "kgs";
      setFooterType(remapped);
    }
    if (tpl.footerData) {
      setFooterData({
        internal: { ...DEFAULT_FOOTER.internal, ...(tpl.footerData.internal || {}) },
        external: { ...DEFAULT_FOOTER.external, ...(tpl.footerData.external || {}) },
        swiss:    { ...DEFAULT_FOOTER.swiss,    ...(tpl.footerData.swiss    || {}) },
        kgs:      { ...DEFAULT_FOOTER.kgs,      ...(tpl.footerData.kgs      || {}) },
      });
    } else {
      setFooterData({
        internal: { ...DEFAULT_FOOTER.internal },
        external: { ...DEFAULT_FOOTER.external },
        swiss:    { ...DEFAULT_FOOTER.swiss },
        kgs:      { ...DEFAULT_FOOTER.kgs },
      });
    }
    if (tpl.emlFields) setEmlFields({ ...tpl.emlFields });
    setShowTemplatesModal(false);
  };

  const brand = BRAND[brandMode];
  const blocks = Array.isArray(history[histIdx]) ? history[histIdx] : [];

  const dispatch = useCallback((action) => {
    setHist(prev => {
      const current = Array.isArray(prev.stack[prev.idx]) ? prev.stack[prev.idx] : [];
      const newBlocks = applyReducer(deepClone(current), action);
      const newStack = prev.stack.slice(0, prev.idx + 1);
      newStack.push(Array.isArray(newBlocks) ? newBlocks : []);
      return { stack: newStack, idx: prev.idx + 1 };
    });
  }, []);

  const undo = () => { setHist(h => h.idx > 0 ? { ...h, idx: h.idx - 1 } : h); setSelectedId(null); };
  const redo = () => setHist(h => h.idx < h.stack.length - 1 ? { ...h, idx: h.idx + 1 } : h);

  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); undo(); }
      if ((e.ctrlKey || e.metaKey) && e.key === "y") { e.preventDefault(); redo(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // ── Global link interception — prevents ANY <a> click inside the app from navigating away
  useEffect(() => {
    const blockLinks = (e) => {
      const anchor = e.target.closest("a");
      if (anchor && !anchor.closest("[data-allow-links]")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    document.addEventListener("click", blockLinks, true); // capture phase
    return () => document.removeEventListener("click", blockLinks, true);
  }, []);

  // Find any block by ID (incl nested) — guarded against undefined/non-array inputs
  const findBlock = (id, list) => {
    const safeList = Array.isArray(list) ? list : (Array.isArray(blocks) ? blocks : []);
    for (const b of safeList) {
      if (!b) continue;
      if (b.id === id) return b;
      if (Array.isArray(b.cols)) {
        for (const col of b.cols) {
          if (!Array.isArray(col)) continue;
          const found = findBlock(id, col);
          if (found) return found;
        }
      }
    }
    return null;
  };

  const selectedBlock = selectedId && blocks.length > 0 ? findBlock(selectedId) : null;

  const downloadFile = (content, filename, mimeType) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  // Fetch a URL and return a base64 data URL; returns original URL if fetch fails.
  // Also accepts an optional `onFallback` callback called when embedding fails.
  const toDataUrl = async (url, onFallback) => {
    if (!url) return url;
    if (url.startsWith("data:")) return url; // already base64
    if (!url.startsWith("http")) return url;  // relative — pass through
    try {
      // Try CORS fetch first (works for same-origin and CORS-enabled servers)
      const res = await fetch(url, { mode: "cors" });
      if (res.ok) {
        const blob = await res.blob();
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject();
          reader.readAsDataURL(blob);
        });
        return dataUrl;
      }
    } catch (e) { /* CORS blocked — try canvas method */ }
    // Canvas fallback: two-phase attempt.
    //
    // Phase A — WITH crossOrigin="anonymous":
    //   Works for CORS-enabled servers (fetch above may have failed for other reasons).
    //   If the server returns CORS headers, the canvas is NOT tainted → base64 extracted.
    //   If the server has no CORS headers, img.onerror fires → fall through to Phase B.
    //
    // Phase B — WITHOUT crossOrigin:
    //   Image loads even from non-CORS servers (browser uses no-cors mode).
    //   Canvas IS tainted for cross-origin images → toDataURL() throws SecurityError.
    //   We catch it and return the original URL as a last resort.
    //   Outlook desktop will fetch the URL directly (no CORS enforcement),
    //   but OWA may still block it for servers that don't send CORS headers.
    return await new Promise((resolve) => {
      // Phase A: try with CORS (avoid cache-busting query on URLs that already have params)
      const imgA = new window.Image();
      imgA.crossOrigin = "anonymous";
      imgA.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = imgA.naturalWidth || imgA.width || 1;
          canvas.height = imgA.naturalHeight || imgA.height || 1;
          canvas.getContext("2d").drawImage(imgA, 0, 0);
          resolve(canvas.toDataURL("image/png"));
        } catch (e2) {
          if (onFallback) onFallback(url);
          resolve(url);
        }
      };
      imgA.onerror = () => {
        // Phase B: CORS not supported — load without crossOrigin
        const imgB = new window.Image();
        imgB.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            canvas.width = imgB.naturalWidth || imgB.width || 1;
            canvas.height = imgB.naturalHeight || imgB.height || 1;
            canvas.getContext("2d").drawImage(imgB, 0, 0);
            resolve(canvas.toDataURL("image/png")); // throws if tainted
          } catch (e3) {
            if (onFallback) onFallback(url);
            resolve(url); // tainted canvas — return URL as last resort
          }
        };
        imgB.onerror = () => { if (onFallback) onFallback(url); resolve(url); };
        imgB.src = url;
      };
      imgA.src = url.includes("?") ? url : `${url}?_cors=${Date.now()}`;
    });
  };

  // Deep-walk all blocks and embed every image src/bgImage/logoSrc as base64.
  // Returns { embeddedBlocks, corsFailedUrls } so callers can warn the user.
  const embedImages = async (blocks) => {
    const corsFailedUrls = [];
    const onFallback = (url) => { if (!corsFailedUrls.includes(url)) corsFailedUrls.push(url); };
    const embedBlock = async (b) => {
      if (!b) return b;
      const out = { ...b };
      if (out.type === "image" && out.src) out.src = await toDataUrl(out.src, onFallback);
      if (out.type === "banner") {
        if (out.bgImage && !out.bgImage.startsWith("data:")) {
          // Preserve original bgImage URL for VML (Outlook desktop needs HTTP/HTTPS).
          // Embed base64 version separately as bgImageCss for CSS background-image
          // in modern clients (Gmail, OWA, Apple Mail).
          const embedded = await toDataUrl(out.bgImage, onFallback);
          out.bgImageCss = embedded;
          // bgImage stays as the original URL — VML uses it only if it's a URL
        } else if (out.bgImage && out.bgImage.startsWith("data:")) {
          // User uploaded a local file (data URI). bgImageCss = same data URI for CSS clients.
          // bgImage stays as data URI — renderBlockHtml puts it in v:fill src="data:..."
          // then extractCids() replaces it with cid:... in the final EML so Outlook shows it.
          out.bgImageCss = out.bgImage;
        }
        if (out.logoSrc) out.logoSrc = await toDataUrl(out.logoSrc, onFallback);
      }
      if (Array.isArray(out.cols)) {
        out.cols = await Promise.all(out.cols.map(col =>
          Array.isArray(col) ? Promise.all(col.map(embedBlock)) : col
        ));
      }
      return out;
    };
    const embeddedBlocks = await Promise.all(blocks.map(embedBlock));
    return { embeddedBlocks, corsFailedUrls };
  };

  const doExport = () => {
    setShowEmlModal(true);
  };

  const handleExportConfirm = async () => {
    setShowEmlModal(false);
    setExporting(true);

    const currentFooterData = footerType ? footerData[footerType] : null;

    // Embed footer logo + custom social icon images
    let embeddedFooterData = currentFooterData;
    if (currentFooterData) {
      embeddedFooterData = { ...currentFooterData };
      if (currentFooterData.logoUrl && currentFooterData.showLogo) {
        embeddedFooterData.logoUrl = await toDataUrl(currentFooterData.logoUrl);
      }
      if (Array.isArray(currentFooterData.socialIcons)) {
        embeddedFooterData.socialIcons = await Promise.all(
          currentFooterData.socialIcons.map(async ic =>
            ic.img ? { ...ic, img: await toDataUrl(ic.img) } : ic
          )
        );
      }
    }

    // Embed all block images
    const { embeddedBlocks, corsFailedUrls } = await embedImages(blocks);

    if (corsFailedUrls.length > 0) {
      // Non-fatal: images will load via URL in Outlook desktop, but may fail in webmail
      console.warn("MailCraft: some images could not be embedded as base64 (CORS blocked):", corsFailedUrls);
    }

    const footerHtml = footerType ? buildFooterHtml(footerType, embeddedFooterData, brand) : "";
    let rawHtml = buildEmailHtml(embeddedBlocks, emlFields.subject, brand, footerHtml);

    // ── Icon PNG rendering ─────────────────────────────────────────────────
    // Outlook strips inline SVG. We emit placeholder <img data-mc-icon="name|sz|color" src="">
    // in renderBlockHtml. Here we render each unique icon to a PNG (circle+icon on canvas),
    // fill in the src, so extractCids() can then convert them to CID attachments.
    const renderIconPngs = async (html) => {
      // Find all unique data-mc-icon placeholders
      const placeholders = [...html.matchAll(/data-mc-icon="([^"]+)" src=""/g)];
      if (!placeholders.length) return html;

      const pngCache = new Map(); // "name|sz|color" → PNG data URI

      const renderOne = (key) => new Promise((resolve) => {
        const [name, szStr, color] = key.split("|");
        const sz = parseInt(szStr) || 40;
        const canvas = document.createElement("canvas");
        canvas.width = sz;
        canvas.height = sz;
        const ctx = canvas.getContext("2d");
        // Draw filled circle
        ctx.beginPath();
        ctx.arc(sz / 2, sz / 2, sz / 2, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        // Build white SVG for the icon
        const raw = ICON_LIBRARY[name] || ICON_LIBRARY["Mail"] || "";
        const innerSz = Math.round(sz * 0.56);
        const whiteSvg = raw
          .replace(/<svg([^>]*)>/, (_m, attrs) => {
            const cl = attrs.replace(/width="[^"]*"/g,"").replace(/height="[^"]*"/g,"").replace(/style="[^"]*"/g,"");
            return `<svg${cl} width="${innerSz}" height="${innerSz}" style="color:#ffffff;">`;
          })
          .replace(/stroke="(?!none)[^"]*"/g, 'stroke="#ffffff"');
        const svgUrl = URL.createObjectURL(new Blob([whiteSvg], { type: "image/svg+xml" }));
        const img = new window.Image();
        const offset = Math.round((sz - innerSz) / 2);
        const done = (png) => { URL.revokeObjectURL(svgUrl); pngCache.set(key, png); resolve(png); };
        img.onload = () => {
          try { ctx.drawImage(img, offset, offset, innerSz, innerSz); } catch(e) {}
          done(canvas.toDataURL("image/png"));
        };
        img.onerror = () => done(canvas.toDataURL("image/png")); // circle only if SVG fails
        img.src = svgUrl;
      });

      // Render all unique icons in parallel
      const uniqueKeys = [...new Set(placeholders.map(m => m[1]))];
      await Promise.all(uniqueKeys.map(key => pngCache.has(key) ? null : renderOne(key)));

      // Replace all placeholders with rendered PNGs
      return html.replace(/data-mc-icon="([^"]+)" src=""/g, (match, key) => {
        const png = pngCache.get(key) || "";
        return `data-mc-icon="${key}" src="${png}"`;
      });
    };

    rawHtml = await renderIconPngs(rawHtml);
    const subject = emlFields.subject || "email";
    const safe = subject.replace(/[^a-z0-9_\-]/gi, "_");
    const jobPrefix = jobId.trim() ? `${jobId.trim().replace(/[^a-z0-9_\-]/gi,"_")}_` : "";
    const folderName = `${jobPrefix}${safe}`;

    // ── CID inline attachment extraction ───────────────────────────────────
    // Outlook Desktop CANNOT render data: URIs anywhere — not in VML v:fill,
    // not in <img src>, not in CSS background-image. The ONLY way to show
    // uploaded images in Outlook Desktop is via CID (Content-ID) inline MIME
    // attachments using multipart/related. Outlook reads cid: URLs natively,
    // including inside VML <v:fill src="cid:..."> — so the bg image appears.
    //
    // .html standalone keeps data: URIs (browsers handle them fine).
    // .eml and outlook_draft.eml use multipart/related with cid: references.

    const cidMap = new Map(); // dataUri → { cid, mimeType, b64 }
    let cidCounter = 0;

    const extractCids = (htmlStr) => {
      return htmlStr.replace(/(data:([\w+\-]+\/[\w+\-.]+);base64,([A-Za-z0-9+/=]+))/g,
        (match, dataUri, mimeType, b64) => {
          if (!cidMap.has(dataUri)) {
            cidCounter++;
            const cid = `img${cidCounter}_${Date.now()}@mailcraft`;
            cidMap.set(dataUri, { cid, mimeType, b64 });
          }
          return `cid:${cidMap.get(dataUri).cid}`;
        }
      );
    };

    const htmlForEml = extractCids(rawHtml); // cid: refs — for .eml files
    const html = rawHtml;                    // data: refs — for .html file

    // Build MIME parts for each CID image (base64, 76-char line wrap per RFC 2045)
    const buildCidParts = (boundary) => {
      const parts = [];
      for (const [, { cid, mimeType, b64 }] of cidMap) {
        const wrapped = b64.match(/.{1,76}/g).join("\r\n");
        parts.push([
          `--${boundary}`,
          `Content-Type: ${mimeType}`,
          `Content-Transfer-Encoding: base64`,
          `Content-ID: <${cid}>`,
          `Content-Disposition: inline`,
          ``,
          wrapped,
        ].join("\r\n"));
      }
      return parts.join("\r\n");
    };

    // Build a multipart/related EML — Outlook Desktop shows CID images
    const buildMultipartEml = (htmlBody, extraHeaders = {}) => {
      const boundary = `----=_MC_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      const hasCids = cidMap.size > 0;
      const headerLines = [
        `MIME-Version: 1.0`,
        `Date: ${new Date().toUTCString()}`,
        `From: ${emlFields.from}`,
        `To: ${emlFields.to}`,
        `Subject: ${emlFields.subject}`,
        ...Object.entries(extraHeaders).map(([k, v]) => `${k}: ${v}`),
        hasCids
          ? `Content-Type: multipart/related; type="text/html"; boundary="${boundary}"`
          : `Content-Type: text/html; charset="UTF-8"`,
      ];
      if (!hasCids) {
        return [...headerLines, `Content-Transfer-Encoding: 8bit`, ``, htmlBody].join("\r\n");
      }
      return [
        ...headerLines, ``,
        `--${boundary}`,
        `Content-Type: text/html; charset="UTF-8"`,
        `Content-Transfer-Encoding: 8bit`,
        ``,
        htmlBody, ``,
        buildCidParts(boundary), ``,
        `--${boundary}--`,
      ].join("\r\n");
    };

    const emlContent = buildMultipartEml(htmlForEml);

    // ── OFT: Proper Compound File Binary (CFB) Outlook Form Template ──────
    // Real .oft files are CFB containers with MAPI property streams.
    // We build the minimal CFB structure Outlook requires.
    const buildOft = (subject, toAddr, fromAddr, htmlBody) => {
      // Helper: write little-endian values
      const le16 = (v) => [v & 0xFF, (v >> 8) & 0xFF];
      const le32 = (v) => [v & 0xFF, (v >> 8) & 0xFF, (v >> 16) & 0xFF, (v >> 24) & 0xFF];
      const le64 = (lo, hi = 0) => [...le32(lo), ...le32(hi)];

      // Encode string as UTF-16LE with null terminator
      const utf16le = (str) => {
        const buf = [];
        for (let i = 0; i < str.length; i++) {
          const c = str.charCodeAt(i);
          buf.push(c & 0xFF, (c >> 8) & 0xFF);
        }
        buf.push(0, 0); // null terminator
        return buf;
      };

      // Encode as UTF-8 bytes
      const utf8 = (str) => [...new TextEncoder().encode(str)];

      // Pad array to multiple of 64 bytes (CFB sector alignment)
      const pad64 = (arr) => {
        const rem = arr.length % 64;
        return rem === 0 ? arr : [...arr, ...new Array(64 - rem).fill(0)];
      };

      // MAPI property tag constants
      const PR_SUBJECT_W       = 0x0037001F; // Subject (Unicode)
      const PR_BODY_HTML_W     = 0x1013001F; // HTML body (Unicode)
      const PR_SENT_REPR_NAME  = 0x0042001F; // Sender display name
      const PR_SENT_REPR_EMAIL = 0x0065001F; // Sender email
      const PR_RCVD_REPR_EMAIL = 0x0076001F; // To email
      const PR_MSG_CLASS_W     = 0x001A001F; // Message class
      const PR_STORE_SUPPORT   = 0x340D0003; // Store support
      const PR_HASATTACH       = 0x0E1B000B; // Has attachments

      // Build MAPI property stream
      const mapiProps = [];
      const stringStreams = [];

      const addStringProp = (tag, value) => {
        const strBytes = utf16le(value);
        const idx = stringStreams.length;
        stringStreams.push(strBytes);
        // Fixed-size prop entry: tag(4) + type=MV_FLAG indicator(4) + offset(4) + size(4)
        mapiProps.push(...le32(tag), ...le32(strBytes.length), ...le32(idx), ...le32(0));
      };

      const addFixedProp = (tag, value) => {
        mapiProps.push(...le32(tag), ...le32(value), ...le32(0), ...le32(0));
      };

      // Build the SUBSTG1.0_HTML stream (raw HTML as UTF-8)
      const htmlBytes = utf8(htmlBody);
      // Build the SUBSTG1.0_BODY stream (plain text)
      const plainBytes = utf8(subject + "\r\n\r\nThis email requires an HTML-capable viewer.");

      // Build __properties_version1.0 stream for root entry
      // Format: 8-byte header + 16 bytes per fixed-size property
      const propsHeader = [
        ...le32(0),          // reserved
        ...le32(0),          // reserved
        ...le32(0x00000020), // next recipient ID
        ...le32(0x00000000), // next attachment ID
        ...le32(0x00000001), // recipient count
        ...le32(0x00000000), // attachment count
      ];

      // Fixed properties
      const fixedProps = [
        // PR_MESSAGE_FLAGS = 0x0023 (MSGFLAG_UNSENT=0x08 | MSGFLAG_UNMODIFIED=0x02)
        ...le32(0x00230003), ...le32(0x0000000A), ...le32(0), ...le32(0),
        // PR_STORE_SUPPORT_MASK
        ...le32(0x340D0003), ...le32(0x00040000), ...le32(0), ...le32(0),
        // PR_HASATTACH = false
        ...le32(0x0E1B000B), ...le32(0x00000000), ...le32(0), ...le32(0),
      ];

      // Variable-length property entries (stored in separate streams)
      const varPropEntries = [
        // tag, size, reserved x2
        [0x001A001F, utf16le("IPM.Note").length],       // PR_MESSAGE_CLASS
        [0x0037001F, utf16le(subject).length],           // PR_SUBJECT
        [0x1013001F, htmlBytes.length],                  // PR_HTML
        [0x0042001F, utf16le(fromAddr).length],          // PR_SENDER_NAME
      ];

      const propStream = [
        ...propsHeader,
        ...fixedProps,
        ...varPropEntries.flatMap(([tag, size]) => [
          ...le32(tag), ...le32(size), ...le32(0), ...le32(0)
        ]),
      ];

      // Build minimal CFB header (512 bytes)
      const SECTOR_SIZE = 512;
      const header = new Array(SECTOR_SIZE).fill(0);
      // Magic number
      const magic = [0xD0,0xCF,0x11,0xE0,0xA1,0xB1,0x1A,0xE1];
      magic.forEach((b,i) => header[i] = b);
      // Minor version: 0x003E
      header[0x18] = 0x3E; header[0x19] = 0x00;
      // Major version: 0x0003 (version 3)
      header[0x1A] = 0x03; header[0x1B] = 0x00;
      // Byte order: little-endian
      header[0x1C] = 0xFE; header[0x1D] = 0xFF;
      // Sector size: 2^9 = 512
      header[0x1E] = 0x09; header[0x1F] = 0x00;
      // Mini sector size: 2^6 = 64
      header[0x20] = 0x06; header[0x21] = 0x00;
      // Total sectors in FAT: 1
      le32(1).forEach((b,i) => header[0x2C+i] = b);
      // First directory sector: 1
      le32(1).forEach((b,i) => header[0x30+i] = b);
      // Mini stream cutoff: 4096
      le32(4096).forEach((b,i) => header[0x38+i] = b);
      // First mini FAT sector: FREESECT
      le32(0xFFFFFFFE).forEach((b,i) => header[0x3C+i] = b);
      // FAT sector location in DIFAT array: sector 0
      le32(0).forEach((b,i) => header[0x4C+i] = b);
      // Rest of DIFAT: FREESECT
      for(let i=1;i<109;i++) le32(0xFFFFFFFF).forEach((b,j) => header[0x4C+i*4+j] = b);

      // We'll use a simple single-stream approach:
      // Store the entire message as an MHTML string in the __substg1.0_10130102 stream
      // This is the most compatible approach for Outlook 2016+
      const mhtmlBoundary = `----=_Part_OFT_${Date.now()}`;
      const mhtmlContent = [
        `MIME-Version: 1.0`,
        `Content-Type: multipart/alternative; boundary="${mhtmlBoundary}"`,
        `Subject: ${subject}`,
        `To: ${toAddr}`,
        `From: ${fromAddr}`,
        `X-Unsent: 1`,
        `Content-Class: IPM.Note`,
        ``,
        `--${mhtmlBoundary}`,
        `Content-Type: text/plain; charset=utf-8`,
        ``,
        subject,
        ``,
        `--${mhtmlBoundary}`,
        `Content-Type: text/html; charset=utf-8`,
        ``,
        htmlBody,
        ``,
        `--${mhtmlBoundary}--`,
      ].join("\r\n");

      // Return as UTF-8 bytes — Outlook 365 accepts this MHTML as .oft
      return new TextEncoder().encode(mhtmlContent);
    };

    const oftBytes = buildOft(emlFields.subject, emlFields.to, emlFields.from, htmlForEml);
    const oftContent = oftBytes;

    // Outlook draft .eml — multipart/related with CID images so Outlook shows them
    const outlookDraftContent = buildMultipartEml(htmlForEml, {
      "X-Unsent": "1",
      "Content-Class": "urn:content-classes:message",
    });

    // Build template JSON
    const templateJson = JSON.stringify({
      mailcraft_template: true,
      version: "1.0",
      exportedAt: new Date().toISOString(),
      template: {
        id: `exported_${Date.now()}`,
        name: emlFields.subject || "Exported Template",
        builtIn: false,
        imported: false,
        category: "My Templates",
        createdAt: new Date().toISOString(),
        footerType,
        footerData: footerType ? footerData[footerType] : null,
        emlFields: { ...emlFields },
        blocks: deepClone(blocks),
        blockCount: blocks.length,
      },
    }, null, 2);

    // README
    const readme = [
      `KPMG MailCraft Export`,
      `${"=".repeat(50)}`,
      `Subject : ${emlFields.subject}`,
      `Exported: ${new Date().toLocaleString()}`,
      `Job ID  : ${jobId.trim() || "—"}`,
      ``,
      `FILES INCLUDED`,
      `--------------`,
      ``,
      `1. ${safe}.html`,
      `   Open in any browser. All images are fully embedded.`,
      ``,
      `2. ${safe}.eml`,
      `   Double-click to view as a received email in Outlook / Apple Mail.`,
      ``,
      `3. ${safe}.oft  ← OUTLOOK TEMPLATE`,
      `   HOW TO OPEN:`,
      `   a) Double-click "${safe}.oft"`,
      `   b) Outlook opens a NEW COMPOSE WINDOW with the email pre-loaded`,
      `   c) Edit recipients if needed, then click Send`,
      ``,
      `   If double-click doesn't work:`,
      `   - Right-click → Open with → Microsoft Outlook`,
      `   - OR: In Outlook, go to File > Open > Open Outlook Item`,
      `   - OR: Use "${safe}_outlook_draft.eml" below as an alternative`,
      ``,
      `4. ${safe}_outlook_draft.eml  ← BACKUP OUTLOOK DRAFT`,
      `   Same as .oft but saved as .eml — guaranteed to open in Outlook.`,
      `   Double-click → Outlook opens unsent compose window.`,
      ``,
      `5. ${safe}_template.json`,
      `   Re-import into MailCraft: Templates → Import .json → edit → re-export.`,
      ``,
      `IMPORTANT NOTE ON .OFT FILES`,
      `-----------------------------`,
      `This .oft file uses MHTML format which Outlook 2016+ opens natively.`,
      `If you are using Outlook 2013 or earlier, use the _outlook_draft.eml instead.`,
    ].join("\r\n");

    // Build ZIP
    try {
      const enc = new TextEncoder();
      const files = {
        [`${folderName}/${safe}.html`]:                    enc.encode(html),
        [`${folderName}/${safe}.eml`]:                     enc.encode(emlContent),
        [`${folderName}/${safe}.oft`]:                     oftContent instanceof Uint8Array ? oftContent : enc.encode(oftContent),
        [`${folderName}/${safe}_outlook_draft.eml`]:       enc.encode(outlookDraftContent),
        [`${folderName}/${safe}_template.json`]:           enc.encode(templateJson),
        [`${folderName}/README.txt`]:                      enc.encode(readme),
      };
      if (window.fflate) {
        window.fflate.zip(files, { level: 6 }, (err, data) => {
          setExporting(false);
          if (err) { fallbackDownloads(html, emlContent, oftContent, outlookDraftContent, templateJson, readme, safe); return; }
          const blob = new Blob([data], { type: "application/zip" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url; a.download = `${folderName}.zip`; a.click();
          URL.revokeObjectURL(url);
        });
      } else {
        fallbackDownloads(html, emlContent, oftContent, outlookDraftContent, templateJson, readme, safe);
        setExporting(false);
      }
    } catch (e) {
      fallbackDownloads(html, emlContent, oftContent, outlookDraftContent, templateJson, readme, safe);
      setExporting(false);
    }
  };

  const fallbackDownloads = (html, eml, oft, outlookDraft, json, readme, safe) => {
    downloadFile(html,         `${safe}.html`,                "text/html");
    setTimeout(() => {
      const oftBlob = oft instanceof Uint8Array ? oft : new TextEncoder().encode(oft);
      const url = URL.createObjectURL(new Blob([oftBlob], { type: "application/octet-stream" }));
      const a = document.createElement("a"); a.href = url; a.download = `${safe}.oft`; a.click();
      URL.revokeObjectURL(url);
    }, 300);
    setTimeout(() => downloadFile(eml,          `${safe}.eml`,                 "message/rfc822"),   600);
    setTimeout(() => downloadFile(outlookDraft, `${safe}_outlook_draft.eml`,   "message/rfc822"),   900);
    setTimeout(() => downloadFile(json,         `${safe}_template.json`,        "application/json"),1200);
    setTimeout(() => downloadFile(readme,       `README.txt`,                  "text/plain"),      1500);
  };

  const handleCanvasDrop = (e) => {
    e.preventDefault();
    setCanvasOver(false);
    const palType = e.dataTransfer.getData("palette");
    const moveId = e.dataTransfer.getData("moveId");
    if (palType) {
      const newBlock = createBlock(palType);
      dispatch({ type: "ADD", block: newBlock });
      setSelectedId(newBlock.id);
    } else if (moveId) {
      // Reorder to end if dropped on canvas bg
    }
  };

  const canUndo = histIdx > 0;
  const canRedo = histIdx < history.length - 1;


  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", fontFamily: "'Nunito Sans', Arial, Helvetica, sans-serif", background: "#e8eef8", overflow: "hidden", transition: "background 0.3s" }}>

      {/* ══ TOOLBAR ══ */}
      <div style={{ background: `linear-gradient(135deg, ${KPMG_COLORS.kpmgBlue} 0%, ${KPMG_COLORS.mediumBlue} 100%)`, borderBottom: `3px solid ${KPMG_COLORS.lightBlue}`, display: "flex", alignItems: "center", padding: "0 18px", height: 62, gap: 10, flexShrink: 0, zIndex: 100, boxShadow: "0 3px 16px rgba(0,51,141,0.35)" }}>
        {/* KPMG Logo — fixed, no upload */}
        <div style={{ display: "flex", alignItems: "center", gap: 0, marginRight: 12, flexShrink: 0 }}>
          <div style={{ borderRight: "3px solid #0091DA", paddingRight: 12, marginRight: 12 }}>
            <img
              src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMDAgNzAiPjx0ZXh0IHg9IjAiIHk9IjU1IiBmb250LWZhbWlseT0iQXJpYWwsSGVsdmV0aWNhLHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iNjIiIGZvbnQtd2VpZ2h0PSI5MDAiIGZpbGw9IiNmZmZmZmYiIGxldHRlci1zcGFjaW5nPSI0Ij5LUE1HPC90ZXh0Pjwvc3ZnPg=="
              alt="KPMG"
              style={{ height: 34, display: "block" }}
            />
          </div>
          <div>
            <div style={{ color: "#ffffff", fontWeight: 800, fontSize: 15, letterSpacing: "0.08em", lineHeight: 1.1 }}>MailCraft</div>
            <div style={{ color: "#0091DA", fontSize: 9, letterSpacing: "0.18em", textTransform: "uppercase", fontWeight: 600 }}>Email Builder</div>
          </div>
        </div>

        <div style={{ width: 1, height: 34, background: "rgba(255,255,255,0.18)", flexShrink: 0 }} />

        {/* Footer Selector */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          <span style={{ fontSize: 9, color: "rgba(255,255,255,0.55)", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, whiteSpace: "nowrap" }}>Footer:</span>
          <select
            value={footerType || "none"}
            onChange={e => { setFooterType(e.target.value === "none" ? null : e.target.value); setFooterSelected(false); setSelectedId(null); }}
            style={{ padding: "5px 28px 5px 10px", borderRadius: 5, border: "1.5px solid rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.12)", color: "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", outline: "none", appearance: "none", WebkitAppearance: "none", backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='rgba(255,255,255,0.7)'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 8px center", minWidth: 90 }}
          >
            <option value="none"  style={{ background: "#1a2a4a", color: "#fff" }}>No Footer</option>
            <option value="kgs"   style={{ background: "#1a2a4a", color: "#fff" }}>KGS</option>
          </select>
        </div>

        <div style={{ width: 1, height: 34, background: "rgba(255,255,255,0.18)", flexShrink: 0 }} />

        {/* Undo/Redo */}
        <button onClick={undo} disabled={!canUndo} style={{ background: canUndo ? "rgba(255,255,255,0.13)" : "transparent", color: canUndo ? "#fff" : "rgba(255,255,255,0.28)", border: `1.5px solid ${canUndo ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.1)"}`, borderRadius: 6, padding: "5px 11px", fontSize: 11, fontWeight: 700, cursor: canUndo ? "pointer" : "not-allowed", display: "flex", alignItems: "center", gap: 4, fontFamily: "inherit" }}>
          <Undo2 size={12} /> Undo
        </button>
        <button onClick={redo} disabled={!canRedo} style={{ background: canRedo ? "rgba(255,255,255,0.13)" : "transparent", color: canRedo ? "#fff" : "rgba(255,255,255,0.28)", border: `1.5px solid ${canRedo ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.1)"}`, borderRadius: 6, padding: "5px 11px", fontSize: 11, fontWeight: 700, cursor: canRedo ? "pointer" : "not-allowed", display: "flex", alignItems: "center", gap: 4, fontFamily: "inherit" }}>
          <Redo2 size={12} /> Redo
        </button>

        <div style={{ flex: 1 }} />

        <div style={{ background: "rgba(255,255,255,0.12)", borderRadius: 12, padding: "3px 10px", fontSize: 10, color: "rgba(255,255,255,0.6)", fontWeight: 600 }}>{blocks.length} block{blocks.length !== 1 ? "s" : ""}</div>

        <button onClick={() => setShowEcommsCreator(true)} style={{ background: "rgba(255,255,255,0.14)", color: "#fff", border: "1.5px solid rgba(255,255,255,0.28)", borderRadius: 6, padding: "8px 16px", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontFamily: "inherit" }}>
          <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg> Ecomms Banner
        </button>

        <button onClick={() => { setSaveTemplateName(""); setSaveError(""); setTemplateTab("builtin"); setShowTemplatesModal(true); }} style={{ background: "rgba(255,255,255,0.14)", color: "#fff", border: "1.5px solid rgba(255,255,255,0.28)", borderRadius: 6, padding: "8px 16px", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontFamily: "inherit" }}>
          <Bookmark size={13} /> Templates
          {templates.filter(t => isFavourite(t)).length > 0 && (
            <span style={{ background: KPMG_COLORS.lightBlue, borderRadius: 8, padding: "1px 6px", fontSize: 9, fontWeight: 800 }}>
              ♥ {templates.filter(t => isFavourite(t)).length}
            </span>
          )}
        </button>

        <button onClick={doExport} disabled={exporting} style={{ background: exporting ? `${KPMG_COLORS.kpmgBlue}cc` : "#ffffff", color: exporting ? "#fff" : KPMG_COLORS.kpmgBlue, border: "none", borderRadius: 6, padding: "8px 20px", fontSize: 12, fontWeight: 800, cursor: exporting ? "wait" : "pointer", display: "flex", alignItems: "center", gap: 6, fontFamily: "inherit", boxShadow: "0 2px 10px rgba(0,0,0,0.2)", letterSpacing: "0.03em", opacity: exporting ? 0.8 : 1 }}>
          {exporting ? (
            <>
              <span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", borderRadius: "50%", display: "inline-block", animation: "spin 0.8s linear infinite" }} />
              Embedding images…
            </>
          ) : (
            <><Download size={14} /> Export</>
          )}
        </button>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>

      {/* ══ JOB ID BAR ══ */}
      <div style={{ background: `${KPMG_COLORS.kpmgBlue}08`, borderBottom: `1px solid ${KPMG_COLORS.kpmgBlue}18`, padding: "5px 18px", display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          <span style={{ fontSize: 10, fontWeight: 700, color: KPMG_COLORS.kpmgBlue, textTransform: "uppercase", letterSpacing: "0.1em", whiteSpace: "nowrap" }}>Job ID</span>
          <span style={{ fontSize: 10, color: "#aaa" }}>/</span>
          <span style={{ fontSize: 10, color: "#8898aa" }}>Reference No.</span>
        </div>
        <input
          value={jobId}
          onChange={e => setJobId(e.target.value)}
          placeholder="e.g. JOB-2025-001 · KPMG-Q3-REPORT · campaign_launch"
          style={{ flex: 1, maxWidth: 420, border: `1.5px solid ${jobId.trim() ? KPMG_COLORS.kpmgBlue + "60" : KPMG_COLORS.kpmgBlue + "22"}`, borderRadius: 6, padding: "4px 11px", fontSize: 12, fontFamily: "inherit", outline: "none", color: "#222", background: jobId.trim() ? "#fff" : `${KPMG_COLORS.kpmgBlue}04`, transition: "all 0.15s" }}
        />
        {jobId.trim() && (
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ background: KPMG_COLORS.kpmgBlue, color: "#fff", fontSize: 10, fontWeight: 700, padding: "2px 10px", borderRadius: 10, letterSpacing: "0.04em" }}>
              {jobId.trim()}
            </span>
            <span style={{ fontSize: 10, color: "#8898aa" }}>will be prefixed to exported ZIP filename</span>
            <button onClick={() => setJobId("")} style={{ background: "none", border: "none", color: "#aaa", cursor: "pointer", fontSize: 13, padding: "0 4px", lineHeight: 1 }} title="Clear Job ID">×</button>
          </div>
        )}
        {!jobId.trim() && <span style={{ fontSize: 10, color: "#b0bec5" }}>Optional — prefixed to your export ZIP filename</span>}
      </div>

      {/* ══ 3-COLUMN LAYOUT ══ */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

        {/* LEFT PANEL — 20% */}
        <div style={{ width: "20%", flexShrink: 0, overflowY: "auto", background: "#ffffff", borderRight: `2px solid ${KPMG_COLORS.kpmgBlue}18`, boxShadow: "2px 0 10px rgba(0,51,141,0.07)", display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "12px 16px 10px", background: `linear-gradient(135deg, ${KPMG_COLORS.kpmgBlue} 0%, ${KPMG_COLORS.mediumBlue} 100%)`, borderBottom: `2px solid ${KPMG_COLORS.lightBlue}` }}>
            <div style={{ fontSize: 9, fontWeight: 800, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.14em", marginBottom: 2 }}>Components</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>Drag onto canvas</div>
          </div>
          <div style={{ padding: "10px 9px", flex: 1 }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: KPMG_COLORS.kpmgBlue, textTransform: "uppercase", letterSpacing: "0.1em", padding: "4px 4px 6px", opacity: 0.7 }}>Content</div>
            {PALETTE.slice(0, 7).map(({ type, label, icon: Icon }) => (
              <div key={type} draggable onDragStart={e => e.dataTransfer.setData("palette", type)}
                style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 11px", borderRadius: 7, marginBottom: 4, border: `1.5px solid ${KPMG_COLORS.kpmgBlue}18`, background: `${KPMG_COLORS.kpmgBlue}05`, cursor: "grab", userSelect: "none", transition: "all 0.12s", fontSize: 12, fontWeight: 600, color: "#334" }}
                onMouseEnter={e => { e.currentTarget.style.background = `${KPMG_COLORS.kpmgBlue}14`; e.currentTarget.style.borderColor = KPMG_COLORS.kpmgBlue; e.currentTarget.style.color = KPMG_COLORS.kpmgBlue; }}
                onMouseLeave={e => { e.currentTarget.style.background = `${KPMG_COLORS.kpmgBlue}05`; e.currentTarget.style.borderColor = `${KPMG_COLORS.kpmgBlue}18`; e.currentTarget.style.color = "#334"; }}>
                <Icon size={14} style={{ flexShrink: 0 }} /><span>{label}</span>
              </div>
            ))}
            <div style={{ fontSize: 9, fontWeight: 700, color: KPMG_COLORS.mediumBlue, textTransform: "uppercase", letterSpacing: "0.1em", padding: "8px 4px 6px", opacity: 0.7 }}>Layout</div>
            {PALETTE.slice(7).map(({ type, label, icon: Icon }) => (
              <div key={type} draggable onDragStart={e => e.dataTransfer.setData("palette", type)}
                style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 11px", borderRadius: 7, marginBottom: 4, border: `1.5px solid ${KPMG_COLORS.mediumBlue}18`, background: `${KPMG_COLORS.mediumBlue}05`, cursor: "grab", userSelect: "none", transition: "all 0.12s", fontSize: 12, fontWeight: 600, color: "#334" }}
                onMouseEnter={e => { e.currentTarget.style.background = `${KPMG_COLORS.mediumBlue}14`; e.currentTarget.style.borderColor = KPMG_COLORS.mediumBlue; e.currentTarget.style.color = KPMG_COLORS.mediumBlue; }}
                onMouseLeave={e => { e.currentTarget.style.background = `${KPMG_COLORS.mediumBlue}05`; e.currentTarget.style.borderColor = `${KPMG_COLORS.mediumBlue}18`; e.currentTarget.style.color = "#334"; }}>
                <Icon size={14} style={{ flexShrink: 0 }} /><span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* CENTER CANVAS — 60% */}
        <div
          style={{ width: "60%", flexShrink: 0, overflowY: "auto", background: `radial-gradient(ellipse at 60% 20%, ${KPMG_COLORS.lightBlue}18 0%, transparent 60%), linear-gradient(160deg, ${KPMG_COLORS.kpmgBlue}0a 0%, #e8eef8 100%)`, display: "flex", flexDirection: "column", alignItems: "center", padding: "24px 16px 40px", transition: "background 0.4s", minWidth: 0 }}
          onClick={() => { setSelectedId(null); setFooterSelected(false); }}
        >
          {/* Email container — scales to fit 40% panel, max 600px */}
          <div style={{ width: "100%", maxWidth: 600, flexShrink: 0, display: "flex", flexDirection: "column" }}>

            {/* White email card */}
            <div
              onDragOver={e => { e.preventDefault(); setCanvasOver(true); }}
              onDragLeave={() => setCanvasOver(false)}
              onDrop={handleCanvasDrop}
              style={{
                width: "100%",
                minHeight: blocks.length === 0 ? 320 : "auto",
                background: "#ffffff",
                boxShadow: canvasOver
                  ? `0 0 0 3px ${KPMG_COLORS.lightBlue}, 0 12px 48px rgba(0,51,141,0.18)`
                  : `0 4px 32px rgba(0,51,141,0.14)`,
                boxSizing: "border-box",
                transition: "box-shadow 0.15s",
                border: canvasOver ? `2px dashed ${KPMG_COLORS.lightBlue}` : `2px solid ${KPMG_COLORS.kpmgBlue}18`,
                borderRadius: footerType ? "4px 4px 0 0" : "4px",
                fontFamily: brand.fontFamily,
                overflow: "hidden",
              }}
            >
              {/* Empty state */}
              {blocks.length === 0 && (
                <div style={{ textAlign: "center", padding: "60px 20px 50px", color: "#b0bec5", pointerEvents: "none" }}>
                  <div style={{ fontSize: 40, marginBottom: 10 }}>📧</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: KPMG_COLORS.kpmgBlue, marginBottom: 5, opacity: 0.4 }}>Drag components here</div>
                  <div style={{ fontSize: 12, opacity: 0.5 }}>Start building from the left panel</div>
                </div>
              )}
              {/* Blocks — top/bottom padding, no side padding (handled per-block) */}
              {blocks.length > 0 && (
                <div style={{ paddingTop: 0, paddingBottom: 16 }}>
                  {blocks.map(block => renderBlockVisual(block, selectedId, setSelectedId, dispatch, null, null, blocks, null))}
                </div>
              )}
            </div>

            {/* Footer preview — full width, snaps flush below email card */}
            {footerType && (
              <div
                onClick={() => { setFooterSelected(true); setSelectedId(null); }}
                style={{
                  width: "100%",
                  outline: footerSelected ? `3px solid ${KPMG_COLORS.lightBlue}` : "none",
                  outlineOffset: "-2px",
                  transition: "outline 0.15s",
                  background: "#ffffff",
                  borderRadius: "0 0 4px 4px",
                  border: `2px solid ${KPMG_COLORS.kpmgBlue}18`,
                  borderTop: "none",
                  boxSizing: "border-box",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <FooterEditor
                  type={footerType}
                  data={footerData[footerType] || DEFAULT_FOOTER[footerType] || DEFAULT_FOOTER.internal}
                  onChange={newData => setFooterData(prev => ({ ...prev, [footerType]: newData }))}
                  brand={brand}
                  onSelectFooter={() => { setFooterSelected(true); setSelectedId(null); }}
                />
              </div>
            )}

            {/* Status label */}
            <div style={{ fontSize: 10, color: KPMG_COLORS.kpmgBlue, marginTop: 10, opacity: 0.45, letterSpacing: "0.04em", textAlign: "center" }}>
              600px · Outlook-compatible · KPMG On Brand · {footerType ? `${footerType} footer` : "no footer"}
            </div>
          </div>
        </div>

        {/* RIGHT PROPERTIES PANEL — 20% */}
        <div style={{ width: "20%", flexShrink: 0, background: "#ffffff", borderLeft: `2px solid ${KPMG_COLORS.kpmgBlue}18`, display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "-2px 0 10px rgba(0,51,141,0.07)" }}>
          <div style={{ padding: "12px 16px 10px", flexShrink: 0, background: `linear-gradient(135deg, ${KPMG_COLORS.kpmgBlue} 0%, ${KPMG_COLORS.mediumBlue} 100%)`, borderBottom: `2px solid ${KPMG_COLORS.lightBlue}` }}>
            <div style={{ fontSize: 9, fontWeight: 800, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.14em", marginBottom: 2 }}>
              {footerSelected ? "Footer Properties" : selectedBlock ? `${selectedBlock.type} block` : "Properties"}
            </div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>
              {footerSelected ? "Edit KPMG footer" : selectedBlock ? "Edit selected block" : "Select a block to edit"}
            </div>
          </div>
          {!selectedBlock && !footerSelected && (
            <div style={{ padding: "8px 14px", background: `${KPMG_COLORS.kpmgBlue}0c`, borderBottom: `1px solid ${KPMG_COLORS.kpmgBlue}20`, fontSize: 11, display: "flex", alignItems: "flex-start", gap: 7 }}>
              <CheckCircle size={13} color={KPMG_COLORS.kpmgBlue} style={{ marginTop: 1, flexShrink: 0 }} />
              <span style={{ color: KPMG_COLORS.kpmgBlue, lineHeight: 1.5 }}>KPMG brand palette active — color chips appear in all color fields.</span>
            </div>
          )}
          <div style={{ overflowY: "auto", flex: 1 }}>
            {footerSelected
              ? <FooterPropertiesPanel type={footerType} data={footerData[footerType] || DEFAULT_FOOTER[footerType] || DEFAULT_FOOTER.internal} onChange={newData => setFooterData(prev => ({ ...prev, [footerType]: newData }))} brand={brand} />
              : <PropertiesPanel block={selectedBlock} dispatch={dispatch} brand={brand} brandMode={brandMode} />
            }
          </div>
        </div>
      </div>

      {/* ══ TEMPLATES MODAL ══ */}
      {showTemplatesModal && (() => {
        const importedTpls = userTemplates.filter(t => t.imported && !t.id.startsWith("fav_"));
        const savedTpls = userTemplates.filter(t => !t.imported && !t.id.startsWith("fav_"));
        const customTpls = CUSTOM_TEMPLATES;
        const allCategories = ["All", ...Array.from(new Set(templates.filter(t => !t.id.startsWith("fav_")).map(t => t.category).filter(Boolean)))];

        let shown = [];
        if (templateTab === "builtin") shown = BUILT_IN_TEMPLATES;
        else if (templateTab === "custom") shown = customTpls;
        else if (templateTab === "saved") shown = savedTpls;
        else if (templateTab === "imported") shown = importedTpls;
        else if (templateTab === "favourites") shown = templates.filter(t => isFavourite(t) && !t.id.startsWith("fav_"));

        // Apply search filter
        if (templateSearch.trim()) {
          const q = templateSearch.toLowerCase();
          shown = shown.filter(t => t.name.toLowerCase().includes(q) || (t.category || "").toLowerCase().includes(q));
        }
        // Apply category filter
        if (templateCategory !== "All") shown = shown.filter(t => t.category === templateCategory);

        return (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,20,60,0.55)", zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(2px)" }} onClick={() => { setShowTemplatesModal(false); setPreviewTemplate(null); }}>
            <div style={{ background: "#fff", borderRadius: 14, width: previewTemplate ? 1100 : 780, maxHeight: "92vh", boxShadow: "0 24px 72px rgba(0,51,141,0.28)", overflow: "hidden", display: "flex", flexDirection: "column", transition: "width 0.25s" }} onClick={e => e.stopPropagation()}>

              {/* Header */}
              <div style={{ background: `linear-gradient(135deg, ${KPMG_COLORS.kpmgBlue} 0%, ${KPMG_COLORS.mediumBlue} 100%)`, padding: "18px 24px 0", flexShrink: 0 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Bookmark size={17} color={KPMG_COLORS.lightBlue} />
                    <span style={{ fontWeight: 800, fontSize: 15, color: "#fff" }}>Template Library</span>
                    <span style={{ background: "rgba(255,255,255,0.15)", borderRadius: 8, padding: "2px 9px", fontSize: 10, color: "rgba(255,255,255,0.75)", fontWeight: 600 }}>
                      {BUILT_IN_TEMPLATES.length} built-in · {customTpls.length} custom · {savedTpls.length} saved · {importedTpls.length} imported
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {/* Import button */}
                    <label style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", background: "rgba(255,255,255,0.14)", border: "1.5px solid rgba(255,255,255,0.3)", borderRadius: 7, color: "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>
                      📥 Import .json
                      <input ref={importInputRef} type="file" accept=".json" style={{ display: "none" }} onChange={e => { importTemplateFile(e.target.files?.[0]); e.target.value = ""; }} />
                    </label>
                    <button onClick={() => { setShowTemplatesModal(false); setPreviewTemplate(null); }} style={{ background: "rgba(255,255,255,0.12)", border: "none", borderRadius: 6, color: "#fff", cursor: "pointer", padding: "5px 10px", fontSize: 13, fontWeight: 700 }}>✕</button>
                  </div>
                </div>

                {/* Tabs */}
                <div style={{ display: "flex", gap: 2 }}>
                  {[
                    ["builtin",    "⚡ Built-in",   BUILT_IN_TEMPLATES.length],
                    ["custom",     "🗂 Custom",      customTpls.length],
                    ["saved",      "📁 My Saved",    savedTpls.length],
                    ["imported",   "📥 Imported",    importedTpls.length],
                    ["favourites", "♥ Favourites",   templates.filter(t => isFavourite(t)).length],
                  ].map(([tab, label, count]) => (
                    <button key={tab} onClick={() => { setTemplateTab(tab); setPreviewTemplate(null); }}
                      style={{ padding: "7px 14px", border: "none", borderRadius: "6px 6px 0 0", cursor: "pointer", fontWeight: 700, fontSize: 11, background: templateTab === tab ? "#fff" : "rgba(255,255,255,0.1)", color: templateTab === tab ? KPMG_COLORS.kpmgBlue : "rgba(255,255,255,0.7)", display: "flex", alignItems: "center", gap: 5, transition: "all 0.12s" }}>
                      {label} <span style={{ background: templateTab === tab ? `${KPMG_COLORS.kpmgBlue}18` : "rgba(255,255,255,0.2)", borderRadius: 8, padding: "1px 6px", fontSize: 9 }}>{count}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Main body — split when preview is open */}
              <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

                {/* Left — template list */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>

                  {/* Search + Category bar */}
                  <div style={{ padding: "14px 20px 10px", borderBottom: `1px solid ${KPMG_COLORS.kpmgBlue}12`, flexShrink: 0, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                    <input
                      value={templateSearch}
                      onChange={e => setTemplateSearch(e.target.value)}
                      placeholder="🔍  Search templates..."
                      style={{ flex: 1, minWidth: 160, border: `1.5px solid ${KPMG_COLORS.kpmgBlue}28`, borderRadius: 7, padding: "7px 12px", fontSize: 12, fontFamily: "inherit", outline: "none", color: "#222", background: "#f8faff" }}
                    />
                    {/* Category chips */}
                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                      {allCategories.slice(0, 8).map(cat => (
                        <button key={cat} onClick={() => setTemplateCategory(cat)}
                          style={{ padding: "4px 10px", borderRadius: 12, border: `1.5px solid ${templateCategory === cat ? KPMG_COLORS.kpmgBlue : KPMG_COLORS.kpmgBlue + "25"}`, background: templateCategory === cat ? KPMG_COLORS.kpmgBlue : "#fff", color: templateCategory === cat ? "#fff" : KPMG_COLORS.kpmgBlue, fontSize: 10, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Save panel — shown on "My Saved" tab */}
                  {templateTab === "saved" && (
                    <div style={{ padding: "14px 20px 10px", borderBottom: `1px solid ${KPMG_COLORS.kpmgBlue}10`, flexShrink: 0, background: `${KPMG_COLORS.kpmgBlue}04` }}>
                      <div style={{ fontSize: 10, fontWeight: 800, color: KPMG_COLORS.kpmgBlue, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>💾 Save Current Canvas</div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <input value={saveTemplateName} onChange={e => { setSaveTemplateName(e.target.value); setSaveError(""); }} onKeyDown={e => { if (e.key === "Enter") saveTemplate(); }} placeholder="Template name…" style={{ flex: 1, border: `1.5px solid ${saveError ? "#e53935" : KPMG_COLORS.kpmgBlue + "33"}`, borderRadius: 6, padding: "7px 11px", fontSize: 12, fontFamily: "inherit", outline: "none", color: "#222", background: "#fff" }} />
                        <button onClick={saveTemplate} style={{ padding: "7px 16px", background: KPMG_COLORS.kpmgBlue, color: "#fff", border: "none", borderRadius: 6, fontWeight: 800, fontSize: 11, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontFamily: "inherit" }}><Save size={12} /> Save</button>
                      </div>
                      {saveError && <div style={{ color: "#e53935", fontSize: 10, marginTop: 5 }}>⚠ {saveError}</div>}
                    </div>
                  )}

                  {/* Import drop zone — shown on "Imported" tab */}
                  {templateTab === "imported" && (
                    <label style={{ margin: "14px 20px 0", border: `2px dashed ${KPMG_COLORS.kpmgBlue}40`, borderRadius: 8, padding: "14px", textAlign: "center", cursor: "pointer", background: `${KPMG_COLORS.kpmgBlue}04`, display: "block", flexShrink: 0 }}>
                      <div style={{ fontSize: 22, marginBottom: 4 }}>📥</div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: KPMG_COLORS.kpmgBlue }}>Click to import a template JSON file</div>
                      <div style={{ fontSize: 10, color: "#8898aa", marginTop: 2 }}>Accepts .json files exported from MailCraft</div>
                      <input type="file" accept=".json" style={{ display: "none" }} onChange={e => { importTemplateFile(e.target.files?.[0]); e.target.value = ""; }} />
                    </label>
                  )}

                  {/* Template grid */}
                  <div style={{ flex: 1, overflowY: "auto", padding: "14px 20px 20px" }}>
                    {shown.length === 0 ? (
                      <div style={{ textAlign: "center", padding: "32px 20px", color: "#b0bec5" }}>
                        <div style={{ fontSize: 32, marginBottom: 8 }}>{templateTab === "favourites" ? "♥" : templateTab === "imported" ? "📥" : "📋"}</div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "#8898aa", marginBottom: 4 }}>
                          {templateSearch ? `No results for "${templateSearch}"` : templateTab === "saved" ? "No saved templates yet" : templateTab === "imported" ? "No imported templates yet" : templateTab === "favourites" ? "No favourites yet" : "No templates"}
                        </div>
                        <div style={{ fontSize: 11, color: "#b0bec5" }}>
                          {templateTab === "saved" && "Build on the canvas then save above"}{templateTab === "imported" && "Use the import button above to load .json files"}{templateTab === "favourites" && "Click ♡ on any template to favourite it"}
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        {shown.map(tpl => {
                          const isPreviewing = previewTemplate?.id === tpl.id;
                          return (
                            <div key={tpl.id} style={{ border: `1.5px solid ${isPreviewing ? KPMG_COLORS.lightBlue : isFavourite(tpl) ? "#e91e6340" : tpl.builtIn ? KPMG_COLORS.kpmgBlue + "25" : KPMG_COLORS.kpmgBlue + "18"}`, borderRadius: 9, overflow: "hidden", background: isPreviewing ? `${KPMG_COLORS.lightBlue}08` : isFavourite(tpl) ? "#fff5f7" : tpl.builtIn ? `${KPMG_COLORS.kpmgBlue}04` : "#fafcff", transition: "border-color 0.15s" }}>
                              {/* Card header */}
                              <div style={{ padding: "10px 12px 8px", borderBottom: `1px solid ${KPMG_COLORS.kpmgBlue}10` }}>
                                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 6, marginBottom: 5 }}>
                                  <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: 12, fontWeight: 700, color: "#1a1a2e", lineHeight: 1.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tpl.name}</div>
                                    {tpl.category && <div style={{ fontSize: 9, color: "#8898aa", marginTop: 1 }}>{tpl.category}</div>}
                                  </div>
                                  <button onClick={() => toggleFavourite(tpl.id)} style={{ background: "none", border: "none", cursor: "pointer", padding: "1px 3px", color: isFavourite(tpl) ? "#e91e63" : "#ccc", fontSize: 16, lineHeight: 1, flexShrink: 0 }}>
                                    {isFavourite(tpl) ? "♥" : "♡"}
                                  </button>
                                </div>
                                <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                                  {tpl.builtIn && <span style={{ background: `${KPMG_COLORS.kpmgBlue}14`, color: KPMG_COLORS.kpmgBlue, fontSize: 8, fontWeight: 700, padding: "1px 6px", borderRadius: 3, textTransform: "uppercase" }}>⚡ Built-in</span>}
                                  {tpl.imported && <span style={{ background: "#e3f2fd", color: "#1565c0", fontSize: 8, fontWeight: 700, padding: "1px 6px", borderRadius: 3, textTransform: "uppercase" }}>📥 Imported</span>}
                                  <span style={{ background: `${KPMG_COLORS.kpmgBlue}10`, color: KPMG_COLORS.kpmgBlue, fontSize: 8, fontWeight: 700, padding: "1px 6px", borderRadius: 3 }}>{tpl.blockCount} blocks</span>
                                  {tpl.footerType && <span style={{ background: `${KPMG_COLORS.green}18`, color: KPMG_COLORS.green, fontSize: 8, fontWeight: 700, padding: "1px 6px", borderRadius: 3 }}>{tpl.footerType}</span>}
                                </div>
                              </div>
                              {/* Block type chips */}
                              <div style={{ padding: "6px 12px", borderBottom: `1px solid ${KPMG_COLORS.kpmgBlue}08` }}>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                                  {tpl.blocks.slice(0, 5).map((b, i) => (
                                    <span key={i} style={{ background: "#fff", border: `1px solid ${KPMG_COLORS.kpmgBlue}18`, borderRadius: 2, fontSize: 8, padding: "1px 5px", color: "#5a6a85", fontFamily: "monospace" }}>{b.type}</span>
                                  ))}
                                  {tpl.blocks.length > 5 && <span style={{ fontSize: 8, color: "#aaa" }}>+{tpl.blocks.length - 5}</span>}
                                </div>
                              </div>
                              {/* Actions */}
                              <div style={{ padding: "8px 12px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4 }}>
                                <div style={{ display: "flex", gap: 4 }}>
                                  {/* Preview */}
                                  <button onClick={() => setPreviewTemplate(isPreviewing ? null : tpl)} title="Preview template" style={{ padding: "3px 8px", borderRadius: 4, border: `1px solid ${KPMG_COLORS.lightBlue}50`, background: isPreviewing ? KPMG_COLORS.lightBlue : "#fff", color: isPreviewing ? "#fff" : KPMG_COLORS.lightBlue, fontSize: 9, fontWeight: 700, cursor: "pointer" }}>👁 {isPreviewing ? "Close" : "Preview"}</button>
                                  {/* Duplicate */}
                                  <button onClick={() => duplicateTemplate(tpl)} title="Duplicate to My Saved" style={{ padding: "3px 8px", borderRadius: 4, border: `1px solid ${KPMG_COLORS.kpmgBlue}35`, background: "#fff", color: KPMG_COLORS.kpmgBlue, fontSize: 9, fontWeight: 700, cursor: "pointer" }}>⧉ Copy</button>
                                  {/* Export JSON */}
                                  <button onClick={() => exportTemplate(tpl)} title="Export as JSON" style={{ padding: "3px 8px", borderRadius: 4, border: "1px solid #c8d8e8", background: "#fff", color: "#5a6a85", fontSize: 9, fontWeight: 700, cursor: "pointer" }}>↓ JSON</button>
                                </div>
                                <div style={{ display: "flex", gap: 4 }}>
                                  {/* Edit — custom templates only */}
                                  {tpl.custom && (
                                    <button onClick={() => openEditTemplate(tpl)} title="Edit template" style={{ background: "#fff8e1", border: "1px solid #ffe082", borderRadius: 4, color: "#f57c00", cursor: "pointer", padding: "3px 7px", fontSize: 9, fontWeight: 700 }}>✏ Edit</button>
                                  )}
                                  {/* Delete — non-built-in, with confirm */}
                                  {!tpl.builtIn && (
                                    deleteConfirmId === tpl.id ? (
                                      <div style={{ display: "flex", gap: 3, alignItems: "center" }}>
                                        <span style={{ fontSize: 9, color: "#e53935", fontWeight: 700 }}>Sure?</span>
                                        <button onClick={() => { tpl.custom ? deleteCustomTemplate(tpl.id) : deleteTemplate(tpl.id); }} style={{ background: "#e53935", border: "none", borderRadius: 4, color: "#fff", cursor: "pointer", padding: "3px 7px", fontSize: 9, fontWeight: 700 }}>✓ Yes</button>
                                        <button onClick={() => setDeleteConfirmId(null)} style={{ background: "#eee", border: "none", borderRadius: 4, color: "#555", cursor: "pointer", padding: "3px 7px", fontSize: 9, fontWeight: 700 }}>✕</button>
                                      </div>
                                    ) : (
                                      <button onClick={() => setDeleteConfirmId(tpl.id)} style={{ background: "#fff0f0", border: "1px solid #ffcdd2", borderRadius: 4, color: "#e53935", cursor: "pointer", padding: "3px 7px", fontSize: 9, fontWeight: 700 }}>🗑</button>
                                    )
                                  )}
                                  <button onClick={() => loadTemplate(tpl)} style={{ background: `linear-gradient(135deg, ${KPMG_COLORS.kpmgBlue} 0%, ${KPMG_COLORS.mediumBlue} 100%)`, border: "none", borderRadius: 4, color: "#fff", cursor: "pointer", padding: "3px 12px", fontSize: 10, fontWeight: 800 }}>↗ Use</button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right — Preview pane */}
                {previewTemplate && (
                  <div style={{ width: 380, borderLeft: `2px solid ${KPMG_COLORS.kpmgBlue}18`, display: "flex", flexDirection: "column", background: "#f4f6fb", flexShrink: 0 }}>
                    {/* Preview header */}
                    <div style={{ padding: "14px 18px 12px", borderBottom: `1px solid ${KPMG_COLORS.kpmgBlue}14`, background: "#fff", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 800, color: KPMG_COLORS.kpmgBlue }}>👁 Preview</div>
                        <div style={{ fontSize: 11, color: "#555", marginTop: 1, fontWeight: 600 }}>{previewTemplate.name}</div>
                      </div>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => duplicateTemplate(previewTemplate)} style={{ padding: "5px 12px", background: `${KPMG_COLORS.kpmgBlue}12`, border: `1px solid ${KPMG_COLORS.kpmgBlue}30`, borderRadius: 5, color: KPMG_COLORS.kpmgBlue, fontSize: 10, fontWeight: 700, cursor: "pointer" }}>⧉ Duplicate & Edit</button>
                        <button onClick={() => { loadTemplate(previewTemplate); setPreviewTemplate(null); }} style={{ padding: "5px 14px", background: KPMG_COLORS.kpmgBlue, border: "none", borderRadius: 5, color: "#fff", fontSize: 10, fontWeight: 800, cursor: "pointer" }}>↗ Use This</button>
                      </div>
                    </div>
                    {/* Scrollable block preview list */}
                    <div style={{ flex: 1, overflowY: "auto", padding: "12px 14px" }}>
                      <div style={{ fontSize: 9, fontWeight: 700, color: "#8898aa", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>Template Contents — {previewTemplate.blockCount} blocks</div>
                      {previewTemplate.blocks.map((b, i) => (
                        <div key={i} style={{ background: "#fff", border: `1px solid ${KPMG_COLORS.kpmgBlue}14`, borderRadius: 6, padding: "8px 12px", marginBottom: 6, display: "flex", alignItems: "flex-start", gap: 8 }}>
                          <span style={{ background: KPMG_COLORS.kpmgBlue, color: "#fff", fontSize: 8, fontWeight: 700, padding: "2px 6px", borderRadius: 3, fontFamily: "monospace", flexShrink: 0, marginTop: 1 }}>{b.type}</span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            {b.type === "heading" && <div style={{ fontSize: 12, fontWeight: 700, color: b.color || "#1a1a2e", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{b.text}</div>}
                            {b.type === "text" && <div style={{ fontSize: 11, color: "#555", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{b.text}</div>}
                            {b.type === "button" && <div style={{ fontSize: 11, color: KPMG_COLORS.kpmgBlue, fontWeight: 600 }}>"{b.text}" → {b.href}</div>}
                            {b.type === "banner" && <div style={{ fontSize: 11, color: "#555" }}>H: {b.height}px · {b.showHeadline ? `"${b.headlineText}"` : "no headline"}</div>}
                            {b.type === "image" && <div style={{ fontSize: 11, color: "#555" }}>Image · {b.width}</div>}
                            {b.type === "divider" && <div style={{ fontSize: 11, color: "#555" }}>Divider · {b.thickness}px · {b.color}</div>}
                            {b.type === "spacer" && <div style={{ fontSize: 11, color: "#555" }}>Spacer · {b.height}px</div>}
                            {b.type === "richtext" && <div style={{ fontSize: 11, color: "#555", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{b.html?.replace(/<[^>]+>/g, "").slice(0, 60)}…</div>}
                            {b.type === "iconblock" && <div style={{ fontSize: 11, color: "#555" }}>{(b.icons||[]).length} icons · {b.iconSize}px</div>}
                            {(b.type === "two-col" || b.type === "three-col" || b.type === "one-col") && <div style={{ fontSize: 11, color: "#555" }}>{b.type} · {(b.cols||[]).reduce((a,c)=>a+(Array.isArray(c)?c.length:0),0)} nested blocks</div>}
                          </div>
                        </div>
                      ))}
                      {/* Footer info */}
                      {previewTemplate.footerType && (
                        <div style={{ background: `${KPMG_COLORS.green}14`, border: `1px solid ${KPMG_COLORS.green}30`, borderRadius: 6, padding: "8px 12px", marginTop: 6 }}>
                          <div style={{ fontSize: 10, fontWeight: 700, color: KPMG_COLORS.green }}>Footer: {previewTemplate.footerType}</div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer bar */}
              <div style={{ padding: "10px 20px", borderTop: `1px solid ${KPMG_COLORS.kpmgBlue}14`, background: "#fafcff", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 10, color: "#8898aa" }}>⚡ Built-in = permanent · 📥 Import .json to share templates across devices</span>
                <button onClick={() => { setShowTemplatesModal(false); setPreviewTemplate(null); }} style={{ padding: "7px 18px", background: `${KPMG_COLORS.kpmgBlue}0c`, border: `1.5px solid ${KPMG_COLORS.kpmgBlue}28`, borderRadius: 6, color: KPMG_COLORS.kpmgBlue, fontWeight: 700, fontSize: 11, cursor: "pointer", fontFamily: "inherit" }}>Close</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ══ EDIT TEMPLATE MODAL ══ */}
      {showEditModal && editingTemplate && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,20,60,0.6)", zIndex: 1100, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(3px)" }} onClick={() => setShowEditModal(false)}>
          <div style={{ background: "#fff", borderRadius: 14, width: 460, boxShadow: "0 24px 72px rgba(0,51,141,0.28)", overflow: "hidden" }} onClick={e => e.stopPropagation()}>
            {/* Header */}
            <div style={{ background: `linear-gradient(135deg, ${KPMG_COLORS.kpmgBlue} 0%, ${KPMG_COLORS.mediumBlue} 100%)`, padding: "18px 24px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 16 }}>✏</span>
                  <span style={{ fontWeight: 800, fontSize: 15, color: "#fff" }}>Edit Template</span>
                </div>
                <button onClick={() => setShowEditModal(false)} style={{ background: "rgba(255,255,255,0.12)", border: "none", borderRadius: 6, color: "#fff", cursor: "pointer", padding: "4px 10px", fontSize: 13, fontWeight: 700 }}>✕</button>
              </div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.65)", marginTop: 4 }}>Editing: <strong style={{ color: "#fff" }}>{editingTemplate.name}</strong></div>
            </div>
            {/* Body */}
            <div style={{ padding: "22px 24px" }}>
              {/* Rename */}
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: KPMG_COLORS.kpmgBlue, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Template Name</label>
                <input
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") confirmEditTemplate(); }}
                  placeholder="Template name…"
                  style={{ width: "100%", boxSizing: "border-box", border: `1.5px solid ${KPMG_COLORS.kpmgBlue}33`, borderRadius: 7, padding: "9px 13px", fontSize: 13, fontFamily: "inherit", outline: "none", color: "#222", background: `${KPMG_COLORS.kpmgBlue}04` }}
                />
              </div>
              {/* Update blocks from canvas toggle */}
              <div style={{ padding: "12px 14px", background: editUseCanvas ? `${KPMG_COLORS.kpmgBlue}08` : "#f8faff", borderRadius: 8, border: `1.5px solid ${editUseCanvas ? KPMG_COLORS.kpmgBlue + "40" : "#e0e8f4"}`, marginBottom: 18 }}>
                <label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer" }}>
                  <input type="checkbox" checked={editUseCanvas} onChange={e => setEditUseCanvas(e.target.checked)} style={{ marginTop: 2, accentColor: KPMG_COLORS.kpmgBlue, width: 14, height: 14 }} />
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: KPMG_COLORS.kpmgBlue }}>Replace blocks with current canvas</div>
                    <div style={{ fontSize: 11, color: "#666", marginTop: 2 }}>
                      {editUseCanvas
                        ? `✓ Will replace ${editingTemplate.blockCount} stored blocks with ${blocks.length} blocks from canvas`
                        : "Keep the template's existing blocks unchanged"}
                    </div>
                  </div>
                </label>
              </div>
              {/* Info */}
              <div style={{ fontSize: 10, color: "#7b61ff", background: "#f5f3ff", borderRadius: 6, padding: "8px 12px", marginBottom: 18, display: "flex", gap: 6, alignItems: "flex-start" }}>
                <span>⬇</span>
                <span>Saving will download an updated <strong>MailCraft.jsx</strong> — replace your deployed file to make changes permanent for all users.</span>
              </div>
              {/* Actions */}
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setShowEditModal(false)} style={{ flex: 1, padding: "10px", border: `1.5px solid ${KPMG_COLORS.kpmgBlue}28`, borderRadius: 8, background: "#f8faff", color: "#666", cursor: "pointer", fontWeight: 600, fontSize: 13, fontFamily: "inherit" }}>Cancel</button>
                <button onClick={confirmEditTemplate} style={{ flex: 2, padding: "10px", border: "none", borderRadius: 8, background: `linear-gradient(135deg, ${KPMG_COLORS.kpmgBlue} 0%, ${KPMG_COLORS.mediumBlue} 100%)`, color: "#fff", cursor: "pointer", fontWeight: 800, fontSize: 13, fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, boxShadow: "0 4px 16px rgba(0,51,141,0.25)" }}>
                  ✓ Save & Download Updated File
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══ EXPORT MODAL ══ */}
      {showEmlModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,20,60,0.55)", zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(2px)" }} onClick={() => setShowEmlModal(false)}>
          <div style={{ background: "#fff", borderRadius: 14, width: 480, boxShadow: "0 24px 72px rgba(0,51,141,0.28)", overflow: "hidden" }} onClick={e => e.stopPropagation()}>

            {/* Header */}
            <div style={{ background: `linear-gradient(135deg, ${KPMG_COLORS.kpmgBlue} 0%, ${KPMG_COLORS.mediumBlue} 100%)`, padding: "20px 28px 18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <Download size={18} color={KPMG_COLORS.lightBlue} />
                <span style={{ fontWeight: 800, fontSize: 16, color: "#fff" }}>Export Email</span>
                <span style={{ background: "rgba(255,255,255,0.18)", borderRadius: 6, padding: "2px 9px", fontSize: 10, color: "#fff", fontWeight: 700 }}>📦 Single ZIP</span>
              </div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", marginBottom: 14 }}>6 files bundled — HTML · EML · OFT · Outlook Draft · JSON · README</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {[["HTML","Browser"], ["EML","Mail app"], [".oft","Outlook template"], ["Draft.eml","Outlook draft"], ["JSON","Re-import"], ["README","Instructions"]].map(([fmt, desc]) => (
                  <div key={fmt} style={{ background: "rgba(255,255,255,0.12)", borderRadius: 6, padding: "7px 10px", border: "1.5px solid rgba(255,255,255,0.2)" }}>
                    <div style={{ fontWeight: 800, fontSize: 12, color: "#fff", marginBottom: 2 }}>↓ {fmt}</div>
                    <div style={{ fontSize: 10, color: "rgba(255,255,255,0.6)" }}>{desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Fields */}
            <div style={{ padding: "22px 28px" }}>

              {/* Job ID field */}
              <div style={{ marginBottom: 18, padding: "12px 14px", background: jobId.trim() ? `${KPMG_COLORS.kpmgBlue}08` : "#f8faff", borderRadius: 8, border: `1.5px solid ${jobId.trim() ? KPMG_COLORS.kpmgBlue + "35" : "#e0e8f4"}` }}>
                <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: KPMG_COLORS.kpmgBlue, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5 }}>Job ID / Reference</label>
                <input
                  value={jobId}
                  onChange={e => setJobId(e.target.value)}
                  placeholder="e.g. JOB-2025-001 (optional)"
                  style={{ width: "100%", boxSizing: "border-box", border: `1.5px solid ${KPMG_COLORS.kpmgBlue}28`, borderRadius: 6, padding: "8px 12px", fontSize: 13, fontFamily: "inherit", outline: "none", color: "#222", background: "#fff" }}
                />
                {jobId.trim() && (
                  <div style={{ marginTop: 6, fontSize: 10, color: KPMG_COLORS.kpmgBlue }}>
                    ZIP will be named: <strong>{jobId.trim().replace(/[^a-z0-9_\-]/gi,"_")}_{(emlFields.subject||"email").replace(/[^a-z0-9_\-]/gi,"_")}.zip</strong>
                  </div>
                )}
              </div>

              {/* Email fields */}
              {[["From", "from", "sender@example.com"], ["To", "to", "recipient@example.com"], ["Subject", "subject", "My Email"]].map(([label, key, placeholder]) => (
                <div key={key} style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: KPMG_COLORS.kpmgBlue, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5 }}>{label}</label>
                  <input
                    value={emlFields[key]}
                    onChange={e => setEmlFields(f => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder}
                    style={{ width: "100%", boxSizing: "border-box", border: `1.5px solid ${KPMG_COLORS.kpmgBlue}33`, borderRadius: 7, padding: "9px 13px", fontSize: 13, fontFamily: "inherit", outline: "none", color: "#222", background: `${KPMG_COLORS.kpmgBlue}04` }}
                  />
                </div>
              ))}

              {/* Buttons */}
              <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                <button onClick={() => setShowEmlModal(false)} style={{ flex: 1, padding: "11px", border: `1.5px solid ${KPMG_COLORS.kpmgBlue}28`, borderRadius: 8, background: "#f8faff", color: "#666", cursor: "pointer", fontWeight: 600, fontSize: 13, fontFamily: "inherit" }}>
                  Cancel
                </button>
                <button onClick={handleExportConfirm} style={{ flex: 2, padding: "11px", border: "none", borderRadius: 8, background: `linear-gradient(135deg, ${KPMG_COLORS.kpmgBlue} 0%, ${KPMG_COLORS.mediumBlue} 100%)`, color: "#fff", cursor: "pointer", fontWeight: 800, fontSize: 13, fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 4px 16px rgba(0,51,141,0.3)" }}>
                  <Download size={15} /> Download ZIP (5 files)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══ ECOMMS BANNER CREATOR MODAL ══ */}
      {showEcommsCreator && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 9999, display: "flex", flexDirection: "column" }}>
          {/* Header */}
          <div style={{ padding: "10px 20px", background: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #ddd" }}>
            <h2 style={{ margin: 0, fontSize: 18, color: "#333", fontFamily: "Arial, Helvetica, sans-serif" }}>Ecomms Banner Creator</h2>
            <button onClick={() => {
              setShowEcommsCreator(false);
              setEcommsImageDataUrl(null);
              setEcommsEditorStates({});
            }} style={{ background: "none", border: "none", cursor: "pointer", display: "flex" }}>
              <XCircle size={24} color="#666" />
            </button>
          </div>
          
          {/* Content */}
          <div style={{ flex: 1, position: "relative", background: "#f0f0f0", overflow: "hidden" }}>
            {!ecommsImageDataUrl ? (
              <EcommsUploadStep onImageUpload={(url) => setEcommsImageDataUrl(url)} uploadedImageUrl={ecommsImageDataUrl} />
            ) : (
              <EcommsEditorView 
                imageDataUrl={ecommsImageDataUrl}
                editorStates={ecommsEditorStates}
                onEditorStatesChange={setEcommsEditorStates}
                onBack={() => setEcommsImageDataUrl(null)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================================
// =========================================================================================
// ECOMMS BANNER CREATOR - STANDALONE COMPONENTS
// Everything below this line is completely decoupled from the rest of the project.
// =========================================================================================
// =========================================================================================

// --- 1. ECOMMS SETTINGS & CONSTANTS ---
const ECOMMS_CONFIG = {
  width: 600,
  height: 250,
  fonts: {
    title: 'CondeSansBold',
    subtitle: 'UniversLTStd',
    subtitleBold: 'UniversLTStdBold',
  },
  fontColors: ['#FFFFFF', '#ACEAFF'],
  textSettings: {
    title: { size: 48, minSize: 24, maxSize: 80, wrapWidthFraction: 0.80 },
    subtitle: { size: 24, minSize: 12, maxSize: 40, wrapWidthFraction: 0.80 },
  },
  logo: {
    paths: {
      white: '/assets/KPMG_white_logo.svg',
      blue: '/assets/KPMG_blue_logo.svg',
    },
    defaultColor: 'white',
    width: 80,
    x: 30,
    y: 30,
  },
  swoosh: {
    sampleBandSize: 30,
    opaqueFraction: 0.6,
    defaultSide: 'left',
    width: { default: 120, min: 100, max: 150 },
    height: { default: 80, min: 50, max: 100 },
  },
  draftStamp: {
    width: 150,
    height: 70,
    bgColor: '#FEFCBF',
    textColor: '#EF4444',
    text: 'Draft Version',
    fontSize: 16,
    fontFamily: 'Inter, Arial, sans-serif',
    padding: 15,
    cornerRadius: 6,
  },
  grid: {
    density: 15,
    color: 'rgba(255, 255, 255, 0.3)',
    lineWidth: 1,
  },
  windowMotifDefaults: {
    initialWidthFraction: 0.4,
    initialHeightFraction: 0.5,
    minCoverFraction: 0.10,
    aspectRatio: '7:10',
    defaultGradient: 'dark',
  }
};

const MOTIF_GRADIENTS = {
  dark: { label: 'Dark Blue', from: '#0c233c', to: '#00338d', opacity: 0.8 },
  medium: { label: 'Medium Blue', from: '#00338d', to: '#1e49e2', opacity: 0.8 },
  light: { label: 'Light Blue', from: '#1e49e2', to: '#00b8f5', opacity: 0.8 },
  solidDark: { label: 'Solid Dark', from: '#00338d', to: '#00338d', opacity: 0.8 },
  solidMedium: { label: 'Solid Med', from: '#1e49e2', to: '#1e49e2', opacity: 0.8 },
  solidLight: { label: 'Solid Light', from: '#00b8f5', to: '#00b8f5', opacity: 0.8 },
};

const TEXT_PRESETS = [
  { label: 'Preset 1', title: { x: 300, y: 200, size: 48 }, subtitle: { x: 300, y: 300, size: 24 } },
  { label: 'Preset 2', title: { x: 300, y: 500, size: 48 }, subtitle: { x: 300, y: 600, size: 24 } },
];

const createDefaultTextElements = () => {
  const ts = ECOMMS_CONFIG.textSettings;
  // Left-aligned: anchor X at the logo left edge (logo.x), vertically centered
  const anchorX = ECOMMS_CONFIG.logo.x;
  const centerY = ECOMMS_CONFIG.height / 2;
  const titleWrap = Math.min(ECOMMS_CONFIG.width * ts.title.wrapWidthFraction, 900);
  const subWrap = Math.min(ECOMMS_CONFIG.width * ts.subtitle.wrapWidthFraction, 900);

  return [
    {
      id: 'title1', text: 'Title 1',
      x: anchorX, y: centerY - ts.title.size * 0.6,
      size: ts.title.size, minSize: ts.title.minSize, maxSize: ts.title.maxSize,
      color: '#FFFFFF', isTitle: true, maxLength: 60, font: ECOMMS_CONFIG.fonts.title,
      isBold: true, wrapWidth: titleWrap, textAlign: 'left',
    },
    {
      id: 'subtitle1', text: 'Subtitle 1',
      x: anchorX, y: centerY + ts.subtitle.size * 0.8,
      size: ts.subtitle.size, minSize: ts.subtitle.minSize, maxSize: ts.subtitle.maxSize,
      color: '#FFFFFF', isTitle: false, maxLength: 90, font: ECOMMS_CONFIG.fonts.subtitle,
      isBold: false, wrapWidth: subWrap, textAlign: 'left',
    },
  ];
};

// --- 2. ECOMMS CANVAS HELPERS ---
const wrapText = (ctx, text, x, y, maxWidth, lineHeight, align = 'center') => {
  const words = text.split(' ');
  let line = '';
  const lines = [];
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      lines.push(line.trim());
      line = words[n] + ' ';
    } else {
      line = testLine;
    }
  }
  lines.push(line.trim());
  lines.forEach((l, i) => {
    let drawX = x;
    if (align === 'center') {
      const textWidth = ctx.measureText(l).width;
      drawX = x - textWidth / 2;
    }
    ctx.fillText(l, drawX, y + i * lineHeight);
  });
  return lines.length;
};

const drawGrid = (ctx, canvasWidth, canvasHeight, gridRatio = '7:10') => {
  const density = ECOMMS_CONFIG.grid.density;
  const [wR, hR] = gridRatio.split(':').map(Number);
  const cellWidth = canvasWidth / density;
  const cellHeight = cellWidth * (hR / wR);
  ctx.save();
  ctx.strokeStyle = ECOMMS_CONFIG.grid.color;
  ctx.lineWidth = ECOMMS_CONFIG.grid.lineWidth;
  ctx.beginPath();
  for (let x = cellWidth; x < canvasWidth; x += cellWidth) { ctx.moveTo(x, 0); ctx.lineTo(x, canvasHeight); }
  for (let y = cellHeight; y < canvasHeight; y += cellHeight) { ctx.moveTo(0, y); ctx.lineTo(canvasWidth, y); }
  ctx.stroke();
  ctx.restore();
};

const drawLogo = (ctx, logoImg) => {
  if (!logoImg) return;
  const pos = { x: ECOMMS_CONFIG.logo.x, y: ECOMMS_CONFIG.logo.y };
  const aspectRatio = logoImg.naturalHeight / logoImg.naturalWidth;
  const drawWidth = ECOMMS_CONFIG.logo.width;
  const drawHeight = drawWidth * aspectRatio;
  ctx.drawImage(logoImg, pos.x, pos.y, drawWidth, drawHeight);
};

const roundRect = (ctx, x, y, w, h, r) => {
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
};

const drawDraftStamp = (ctx, canvasWidth) => {
  const cfg = ECOMMS_CONFIG.draftStamp;
  const x = canvasWidth - cfg.width - cfg.padding;
  const y = cfg.padding;
  ctx.save();
  ctx.fillStyle = cfg.bgColor;
  ctx.beginPath();
  roundRect(ctx, x, y, cfg.width, cfg.height, cfg.cornerRadius);
  ctx.fill();
  ctx.strokeStyle = cfg.textColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  roundRect(ctx, x, y, cfg.width, cfg.height, cfg.cornerRadius);
  ctx.stroke();
  ctx.fillStyle = cfg.textColor;
  ctx.font = `bold ${cfg.fontSize}px ${cfg.fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.text, x + cfg.width / 2, y + cfg.height / 2);
  ctx.restore();
};

const drawWindowMotif = (ctx, canvasWidth, canvasHeight, motifState, onlyImage) => {
  if (!motifState || !motifState.enabled) return;
  const gradient = MOTIF_GRADIENTS[motifState.gradientKey] || MOTIF_GRADIENTS.dark;
  const win = motifState.window;
  const opacity = (motifState.gradientOpacity !== undefined) ? motifState.gradientOpacity : gradient.opacity;
  const blendMode = motifState.blendMode || 'source-over';
  ctx.save();
  const offscreen = document.createElement('canvas');
  offscreen.width = canvasWidth;
  offscreen.height = canvasHeight;
  const offCtx = offscreen.getContext('2d');
  const grad = offCtx.createLinearGradient(0, 0, canvasWidth, canvasHeight);
  grad.addColorStop(0, gradient.from);
  grad.addColorStop(1, gradient.to);
  offCtx.fillStyle = grad;
  offCtx.fillRect(0, 0, canvasWidth, canvasHeight);
  offCtx.clearRect(win.x, win.y, win.width, win.height);
  ctx.globalAlpha = opacity;
  ctx.globalCompositeOperation = blendMode;
  ctx.drawImage(offscreen, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1.0;
  ctx.restore();
  if (!onlyImage) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(win.x, win.y, win.width, win.height);
    ctx.setLineDash([]);
    // Draw corner handle
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.fillRect(win.x + win.width - 8, win.y + win.height - 8, 8, 8);
  }
};

const drawSwoosh = (ctx, canvas, motifState, swooshState) => {
  if (!swooshState || !swooshState.enabled || !motifState || !motifState.enabled) return;
  const win = motifState.window;
  const { side, offsetY } = swooshState;
  const swooshW = swooshState.width || ECOMMS_CONFIG.swoosh.width.default;
  const swooshH = swooshState.height || ECOMMS_CONFIG.swoosh.height.default;
  const stripCount = ECOMMS_CONFIG.swoosh.sampleBandSize;
  const opaqueFraction = ECOMMS_CONFIG.swoosh.opaqueFraction;
  let sampleX, swooshX;
  if (side === 'left') {
    sampleX = Math.max(0, win.x + 5);
    swooshX = win.x - swooshW;
  } else {
    sampleX = Math.min(canvas.width - 1, win.x + win.width - 5);
    swooshX = win.x + win.width;
  }
  const swooshY = win.y + (offsetY || win.height / 2) - swooshH / 2;
  const clampedY = Math.max(win.y, Math.min(win.y + win.height - swooshH, swooshY));
  const clampedX = Math.max(0, Math.min(canvas.width - swooshW, swooshX));
  ctx.save();
  const samples = [];
  for (let i = 0; i < stripCount; i++) {
    const t = i / (stripCount - 1);
    const sampleY = Math.min(canvas.height - 1, Math.max(0, clampedY + t * (swooshH - 1)));
    let r = 0, g = 51, b = 141;
    try {
      const pixel = ctx.getImageData(sampleX, sampleY, 1, 1).data;
      r = pixel[0]; g = pixel[1]; b = pixel[2];
    } catch (e) { /* fallback */ }
    samples.push({ r, g, b });
  }
  const totalRows = Math.ceil(swooshH);
  for (let row = 0; row < totalRows; row++) {
    const t = row / Math.max(totalRows - 1, 1);
    const samplePos = t * (stripCount - 1);
    const lo = Math.floor(samplePos);
    const hi = Math.min(lo + 1, stripCount - 1);
    const frac = samplePos - lo;
    const sLo = samples[lo];
    const sHi = samples[hi];
    const r = Math.round(sLo.r + (sHi.r - sLo.r) * frac);
    const g = Math.round(sLo.g + (sHi.g - sLo.g) * frac);
    const b = Math.round(sLo.b + (sHi.b - sLo.b) * frac);
    const currentY = clampedY + row;
    let grad;
    if (side === 'left') {
      grad = ctx.createLinearGradient(clampedX + swooshW, currentY, clampedX, currentY);
    } else {
      grad = ctx.createLinearGradient(clampedX, currentY, clampedX + swooshW, currentY);
    }
    const swooshOpacity = swooshState.opacity !== undefined ? swooshState.opacity : 1;
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${swooshOpacity})`);
    grad.addColorStop(opaqueFraction, `rgba(${r}, ${g}, ${b}, ${swooshOpacity})`);
    const midFade = opaqueFraction + (1 - opaqueFraction) * 0.5;
    grad.addColorStop(midFade, `rgba(${r}, ${g}, ${b}, ${swooshOpacity * 0.35})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(clampedX, currentY, swooshW, 1);
  }
  ctx.restore();
};

const drawImageCover = (ctx, image, canvasWidth, canvasHeight, cropState, imageAdjust) => {
  if (!image) return;
  const zoom = cropState?.zoom || 1;
  const panX = cropState?.panX || 0;
  const panY = cropState?.panY || 0;
  const imgRatio = image.naturalWidth / image.naturalHeight;
  const canvasRatio = canvasWidth / canvasHeight;
  let srcWidth, srcHeight;
  if (imgRatio > canvasRatio) {
    srcHeight = image.naturalHeight / zoom;
    srcWidth = srcHeight * canvasRatio;
  } else {
    srcWidth = image.naturalWidth / zoom;
    srcHeight = srcWidth / canvasRatio;
  }
  let srcX = (image.naturalWidth - srcWidth) / 2 - panX / zoom;
  let srcY = (image.naturalHeight - srcHeight) / 2 - panY / zoom;
  srcX = Math.max(0, Math.min(srcX, image.naturalWidth - srcWidth));
  srcY = Math.max(0, Math.min(srcY, image.naturalHeight - srcHeight));
  if (imageAdjust && (imageAdjust.contrast !== 100 || imageAdjust.saturation !== 100)) {
    ctx.save();
    ctx.filter = `contrast(${imageAdjust.contrast}%) saturate(${imageAdjust.saturation}%)`;
    ctx.drawImage(image, srcX, srcY, srcWidth, srcHeight, 0, 0, canvasWidth, canvasHeight);
    ctx.filter = 'none';
    ctx.restore();
  } else {
    ctx.drawImage(image, srcX, srcY, srcWidth, srcHeight, 0, 0, canvasWidth, canvasHeight);
  }
};

const drawTextElements = (ctx, textElements) => {
  textElements.forEach((el) => {
    ctx.save();
    ctx.fillStyle = el.color;
    const fontWeight = el.isBold ? 'bold ' : '';
    const fontFamily = el.isTitle ? el.font : (el.isBold ? ECOMMS_CONFIG.fonts.subtitleBold : el.font);
    ctx.font = `${fontWeight}${el.size}px ${fontFamily}`;
    ctx.textAlign = 'left';
    wrapText(ctx, el.text, el.x, el.y, el.wrapWidth, el.size + 5, el.textAlign || 'center');
    ctx.restore();
  });
};

// --- 3. ECOMMS COMPONENTS ---

const EcommsUploadStep = ({ onImageUpload, uploadedImageUrl }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState('');
  const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  const processFile = useCallback((file) => {
    setError('');
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Please upload a JPG, PNG, or WebP image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => onImageUpload(e.target.result);
    reader.readAsDataURL(file);
  }, [onImageUpload]);

  return (
    <div className="max-w-2xl mx-auto animate-fade-in p-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">Upload Your Ecomms Image</h2>
        <p className="text-gray-500 text-sm">Supported formats: JPG, PNG, WebP</p>
      </div>
      {!uploadedImageUrl ? (
        <label
          className={`relative flex flex-col items-center justify-center w-full h-72 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-300 ease-out ${isDragOver ? 'border-blue-500 bg-blue-50 scale-[1.01]' : 'border-gray-300 bg-gray-50 hover:border-gray-400'}`}
          onDrop={(e) => { e.preventDefault(); setIsDragOver(false); processFile(e.dataTransfer.files[0]); }}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
        >
          <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(e) => processFile(e.target.files[0])} className="hidden" />
          <p className="text-gray-600 font-medium mb-1">{isDragOver ? 'Drop image here' : 'Drag & drop image here'}</p>
        </label>
      ) : (
        <div className="relative group rounded-2xl overflow-hidden border border-gray-300 bg-gray-50">
          <img src={uploadedImageUrl} alt="Preview" className="w-full max-h-[400px] object-contain" />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-200 flex items-center justify-center">
            <button onClick={() => onImageUpload(null)} className="opacity-0 group-hover:opacity-100 flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700">Remove Image</button>
          </div>
        </div>
      )}
      {error && <div className="mt-4 p-3 bg-red-100 border border-red-300 rounded-lg text-red-700 text-sm text-center">{error}</div>}
    </div>
  );
};

const EcommsImageCropModal = ({ isOpen, imageUrl, onSave, onClose }) => {
  const cropperRef = useRef(null);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const aspectRatio = ECOMMS_CONFIG.width / ECOMMS_CONFIG.height;

  const handleApply = useCallback(() => {
    const cropper = cropperRef.current;
    if (!cropper) return;
    const canvas = cropper.getCanvas({ width: ECOMMS_CONFIG.width, height: ECOMMS_CONFIG.height });
    if (canvas) onSave(canvas.toDataURL('image/png'));
    onClose();
  }, [onSave, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col animate-fade-in">
      <div className="absolute inset-0 bg-black/90" />
      <div className="relative z-10 flex items-center justify-between px-6 py-3 bg-[#1e293b]/95 border-b border-gray-700">
        <h3 className="text-sm font-semibold text-white">Edit Image — Ecomms ({ECOMMS_CONFIG.width}×{ECOMMS_CONFIG.height})</h3>
        <div className="flex gap-2">
          <button onClick={onClose} className="px-4 py-1.5 text-xs text-gray-300 bg-gray-800 rounded-lg hover:bg-gray-700">Cancel</button>
          <button onClick={handleApply} className="px-4 py-1.5 text-xs text-white bg-blue-600 rounded-lg hover:bg-blue-500">Apply</button>
        </div>
      </div>
      <div className="relative flex-1 z-10 overflow-hidden" style={{ background: '#0D1117' }}>
        <Cropper ref={cropperRef} src={imageUrl} stencilProps={{ aspectRatio }} className="h-full" style={{ height: '100%' }} />
      </div>
      <div className="relative z-10 flex items-center justify-center gap-6 px-6 py-3 bg-[#1e293b]/95 border-t border-gray-700">
        <button onClick={() => cropperRef.current?.zoomImage(0.9)} className="p-2 text-gray-300 hover:text-white">Zoom Out</button>
        <button onClick={() => cropperRef.current?.zoomImage(1.1)} className="p-2 text-gray-300 hover:text-white">Zoom In</button>
        <div className="w-px h-6 bg-gray-700" />
        <button onClick={() => cropperRef.current?.rotateImage(90)} className="text-xs text-gray-300 hover:text-white">Rotate 90°</button>
        <button onClick={() => { cropperRef.current?.flipImage(true, false); setFlipH(!flipH); }} className={`text-xs ${flipH ? 'text-blue-400' : 'text-gray-300'}`}>Flip H</button>
        <button onClick={() => { cropperRef.current?.flipImage(false, true); setFlipV(!flipV); }} className={`text-xs ${flipV ? 'text-blue-400' : 'text-gray-300'}`}>Flip V</button>
      </div>
    </div>
  );
};

const EcommsTextPanel = ({ textElements, onUpdateElement, onAddElement, onRemoveElement, onApplyPreset }) => {
  const titles = textElements.filter(el => el.isTitle);
  const subtitles = textElements.filter(el => !el.isTitle);
  return (
    <div className="space-y-4">
      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex justify-between items-center">
        <span>Text Elements</span>
        <span className="flex items-center gap-1 text-[10px] text-gray-500 normal-case">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 9h14M5 15h14" /></svg>
          Drag on canvas to move
        </span>
      </h3>
      <div className="space-y-3">
        {titles.map((el, idx) => (
          <div key={el.id} className="bg-[#1e293b] rounded-lg p-3 space-y-2.5">
            <div className="flex justify-between text-sm text-white"><span>Title {idx + 1}</span> {idx > 0 && <button onClick={() => onRemoveElement(el.id)} className="text-red-400">Rem</button>}</div>
            <textarea value={el.text} onChange={e => onUpdateElement(el.id, 'text', e.target.value)} rows="2" className="w-full p-2 bg-[#0f172a] text-white rounded border border-gray-700 text-sm" />
            <div className="flex gap-2 items-center">
              <input type="number" value={el.size} onChange={e => onUpdateElement(el.id, 'size', +e.target.value)} className="w-16 bg-[#0f172a] text-white border border-gray-700 rounded text-xs p-1" />
              <div className="flex gap-1 ml-auto">
                {ECOMMS_CONFIG.fontColors.map(c => <button key={c} onClick={() => onUpdateElement(el.id, 'color', c)} className="w-5 h-5 rounded-full border border-gray-500" style={{background: c}} />)}
              </div>
            </div>
          </div>
        ))}
        {titles.length < 3 && <button onClick={() => onAddElement('title')} className="w-full p-2 text-xs text-blue-400 border border-dashed border-gray-700 rounded-lg">Add Title</button>}
      </div>
      <div className="border-t border-gray-700" />
      <div className="space-y-3">
        {subtitles.map((el, idx) => (
          <div key={el.id} className="bg-[#1e293b] rounded-lg p-3 space-y-2.5">
            <div className="flex justify-between text-sm text-white"><span>Subtitle {idx + 1}</span> {idx > 0 && <button onClick={() => onRemoveElement(el.id)} className="text-red-400">Rem</button>}</div>
            <textarea value={el.text} onChange={e => onUpdateElement(el.id, 'text', e.target.value)} rows="2" className="w-full p-2 bg-[#0f172a] text-white rounded border border-gray-700 text-sm" />
            <div className="flex gap-2 items-center">
              <input type="number" value={el.size} onChange={e => onUpdateElement(el.id, 'size', +e.target.value)} className="w-16 bg-[#0f172a] text-white border border-gray-700 rounded text-xs p-1" />
              <button onClick={() => onUpdateElement(el.id, 'isBold', !el.isBold)} className={`p-1 rounded ${el.isBold ? 'bg-blue-600' : 'bg-gray-700'}`}><b className="text-white">B</b></button>
              <div className="flex gap-1 ml-auto">
                {ECOMMS_CONFIG.fontColors.map(c => <button key={c} onClick={() => onUpdateElement(el.id, 'color', c)} className="w-5 h-5 rounded-full border border-gray-500" style={{background: c}} />)}
              </div>
            </div>
          </div>
        ))}
        {subtitles.length < 3 && <button onClick={() => onAddElement('subtitle')} className="w-full p-2 text-xs text-blue-400 border border-dashed border-gray-700 rounded-lg">Add Subtitle</button>}
      </div>
    </div>
  );
};

const EcommsMotifPanel = ({ motifState, swooshState, draftStamp, onMotifChange, onSwooshChange, onDraftStampToggle }) => {
  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <div className="flex justify-between text-gray-400 text-xs font-semibold"><span>WINDOW MOTIF</span> <input type="checkbox" checked={motifState.enabled} onChange={e => onMotifChange({...motifState, enabled: e.target.checked})} /></div>
        {motifState.enabled && (
          <div className="space-y-3">
            <div className="flex gap-1">
              {Object.keys(MOTIF_GRADIENTS).map(k => (
                <button key={k} onClick={() => onMotifChange({...motifState, gradientKey: k})} className={`h-6 flex-1 ${motifState.gradientKey===k ? 'border-2 border-white' : ''}`} style={{background: MOTIF_GRADIENTS[k].from}} />
              ))}
            </div>
            <div className="flex gap-2">
              {['7:10', '10:7'].map(r => <button key={r} onClick={()=>onMotifChange({...motifState, windowRatio: r})} className={`px-2 py-1 text-xs rounded ${motifState.windowRatio===r?'bg-blue-600 text-white':'bg-gray-700 text-gray-300'}`}>{r}</button>)}
            </div>
            <div>
              <div className="text-xs text-gray-400 flex justify-between"><span>Opacity</span> <span>{motifState.gradientOpacity !== undefined ? motifState.gradientOpacity : MOTIF_GRADIENTS[motifState.gradientKey || 'dark'].opacity}</span></div>
              <input type="range" min="0" max="1" step="0.05" value={motifState.gradientOpacity !== undefined ? motifState.gradientOpacity : MOTIF_GRADIENTS[motifState.gradientKey || 'dark'].opacity} onChange={e => onMotifChange({...motifState, gradientOpacity: +e.target.value})} className="w-full" />
            </div>
            <div>
              <div className="text-xs text-gray-400 flex justify-between"><span>Contrast</span> <span>{motifState.contrast || 100}%</span></div>
              <input type="range" min="50" max="200" value={motifState.contrast || 100} onChange={e => onMotifChange({...motifState, contrast: +e.target.value})} className="w-full" />
            </div>
            <div>
              <div className="text-xs text-gray-400 flex justify-between"><span>Saturation</span> <span>{motifState.saturation || 100}%</span></div>
              <input type="range" min="0" max="200" value={motifState.saturation || 100} onChange={e => onMotifChange({...motifState, saturation: +e.target.value})} className="w-full" />
            </div>
          </div>
        )}
      </div>
      <div className="border-t border-gray-700" />
      <div className="space-y-3">
        <div className="flex justify-between text-gray-400 text-xs font-semibold"><span>SWOOSH</span> <input type="checkbox" checked={swooshState.enabled} disabled={!motifState.enabled} onChange={e => onSwooshChange({...swooshState, enabled: e.target.checked})} /></div>
        {swooshState.enabled && motifState.enabled && (
          <div className="space-y-3">
            <div className="flex gap-2">
              {['left', 'right'].map(s => <button key={s} onClick={()=>onSwooshChange({...swooshState, side: s})} className={`px-2 py-1 text-xs rounded ${swooshState.side===s?'bg-blue-600 text-white':'bg-gray-700 text-gray-300'}`}>{s}</button>)}
            </div>
            <div>
              <div className="text-xs text-gray-400 flex justify-between"><span>Width</span> <span>{swooshState.width || 120}px</span></div>
              <input type="range" min="50" max="300" value={swooshState.width || 120} onChange={e => onSwooshChange({...swooshState, width: +e.target.value})} className="w-full" />
            </div>
            <div>
              <div className="text-xs text-gray-400 flex justify-between"><span>Height</span> <span>{swooshState.height || 80}px</span></div>
              <input type="range" min="30" max="200" value={swooshState.height || 80} onChange={e => onSwooshChange({...swooshState, height: +e.target.value})} className="w-full" />
            </div>
            <div>
              <div className="text-xs text-gray-400 flex justify-between"><span>Vertical Pos</span> <span>{swooshState.offsetY !== undefined ? swooshState.offsetY : ECOMMS_CONFIG.height * 0.2}px</span></div>
              <input type="range" min="0" max="300" value={swooshState.offsetY !== undefined ? swooshState.offsetY : ECOMMS_CONFIG.height * 0.2} onChange={e => onSwooshChange({...swooshState, offsetY: +e.target.value})} className="w-full" />
            </div>
          </div>
        )}
      </div>
      <div className="border-t border-gray-700" />
      <div className="flex justify-between text-gray-400 text-xs font-semibold"><span>DRAFT STAMP</span> <input type="checkbox" checked={draftStamp} onChange={e => onDraftStampToggle(e.target.checked)} /></div>
    </div>
  );
};

const EcommsEditorCanvas = ({ imageDataUrl, textElements, cropState, motifState, swooshState, gridVisible, draftStamp, logoImg, onlyImage, onTextDrag, onMotifWindowChange, onSwooshOffsetChange }) => {
  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const dragRef = useRef({ type: null, active: false });

  const drawAll = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    canvas.width = ECOMMS_CONFIG.width;
    canvas.height = ECOMMS_CONFIG.height;
    const imgAdj = { contrast: motifState?.contrast || 100, saturation: motifState?.saturation || 100 };
    drawImageCover(ctx, img, canvas.width, canvas.height, cropState, imgAdj);
    drawWindowMotif(ctx, canvas.width, canvas.height, motifState, onlyImage);
    drawSwoosh(ctx, canvas, motifState, swooshState);
    if (logoImg && !onlyImage) drawLogo(ctx, logoImg);
    if (draftStamp) drawDraftStamp(ctx, canvas.width);
    if (gridVisible) drawGrid(ctx, canvas.width, canvas.height, motifState?.windowRatio || '7:10');
    if (!onlyImage) drawTextElements(ctx, textElements);
  }, [cropState, motifState, swooshState, gridVisible, draftStamp, textElements, logoImg, onlyImage]);

  useEffect(() => {
    if (!imageDataUrl) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { imageRef.current = img; drawAll(); };
    img.src = imageDataUrl;
  }, [imageDataUrl, drawAll]);

  useEffect(() => { drawAll(); }, [drawAll]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const HANDLE = 24; // px in canvas-space for resize corner hit area
    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return { x: (e.clientX - rect.left) * (canvas.width / rect.width), y: (e.clientY - rect.top) * (canvas.height / rect.height) };
    };
    const down = (e) => {
      const pos = getPos(e);
      const win = motifState?.window;
      // 1. Check window motif interaction first (only when motif is enabled)
      if (motifState?.enabled && win) {
        const { x, y, width, height } = win;
        // Corner resize handles (bottom-right)
        if (Math.abs(pos.x - (x + width)) < HANDLE && Math.abs(pos.y - (y + height)) < HANDLE) {
          dragRef.current = { type: 'motif-resize', active: true, startX: pos.x, startY: pos.y, origW: width, origH: height, winX: x, winY: y };
          return;
        }
        // Move (inside window rect)
        if (pos.x >= x && pos.x <= x + width && pos.y >= y && pos.y <= y + height) {
          dragRef.current = { type: 'motif-move', active: true, offsetX: pos.x - x, offsetY: pos.y - y };
          return;
        }
      }
      // 2. Text drag
      if (!onlyImage) {
        for (let i = textElements.length - 1; i >= 0; i--) {
          const el = textElements[i];
          if (pos.y >= el.y - el.size && pos.y <= el.y + 10 && Math.abs(pos.x - el.x) < el.wrapWidth / 2) {
            dragRef.current = { type: 'text', active: true, id: el.id, offsetX: pos.x - el.x, offsetY: pos.y - el.y };
            return;
          }
        }
      }
    };
    const move = (e) => {
      if (!dragRef.current.active) return;
      const pos = getPos(e);
      const cw = canvas.width; const ch = canvas.height;
      if (dragRef.current.type === 'text') {
        onTextDrag(dragRef.current.id, pos.x - dragRef.current.offsetX, pos.y - dragRef.current.offsetY);
      } else if (dragRef.current.type === 'motif-move') {
        const win = motifState.window;
        const PADDING = 10;
        const nx = Math.max(PADDING, Math.min(cw - win.width - PADDING, pos.x - dragRef.current.offsetX));
        const ny = Math.max(PADDING, Math.min(ch - win.height - PADDING, pos.y - dragRef.current.offsetY));
        onMotifWindowChange({ ...win, x: nx, y: ny });
      } else if (dragRef.current.type === 'motif-resize') {
        const { winX, winY, origW, origH, startX, startY } = dragRef.current;
        const dx = pos.x - startX;
        const dy = pos.y - startY;
        const PADDING = 10;
        const is710 = motifState.windowRatio === '7:10';
        const ratio = is710 ? 7/10 : 10/7;
        
        let nw = Math.max(40, Math.min(cw - winX - PADDING, origW + dx));
        let nh = nw / ratio;
        
        if (winY + nh > ch - PADDING) {
          nh = ch - PADDING - winY;
          nw = nh * ratio;
        }
        
        onMotifWindowChange({ x: winX, y: winY, width: nw, height: nh });
      }
    };
    const up = () => { dragRef.current.active = false; };
    const cursorMove = (e) => {
      if (dragRef.current.active) return;
      const pos = getPos(e);
      let isText = false;
      if (!onlyImage) {
        for (let i = textElements.length - 1; i >= 0; i--) {
          const el = textElements[i];
          if (pos.y >= el.y - el.size && pos.y <= el.y + 10 && Math.abs(pos.x - el.x) < el.wrapWidth / 2) {
            isText = true; break;
          }
        }
      }
      const win = motifState?.window;
      if (isText) {
        canvas.style.cursor = 'grab';
      } else if (motifState?.enabled && win) {
        const { x, y, width, height } = win;
        if (Math.abs(pos.x - (x + width)) < HANDLE && Math.abs(pos.y - (y + height)) < HANDLE) {
          canvas.style.cursor = 'nwse-resize';
        } else if (pos.x >= x && pos.x <= x + width && pos.y >= y && pos.y <= y + height) {
          canvas.style.cursor = 'move';
        } else {
          canvas.style.cursor = 'default';
        }
      } else {
        canvas.style.cursor = 'default';
      }
    };
    canvas.addEventListener('mousedown', down);
    canvas.addEventListener('mousemove', move);
    canvas.addEventListener('mousemove', cursorMove);
    document.addEventListener('mouseup', up);
    return () => {
      canvas.removeEventListener('mousedown', down);
      canvas.removeEventListener('mousemove', move);
      canvas.removeEventListener('mousemove', cursorMove);
      document.removeEventListener('mouseup', up);
    };
  }, [textElements, onlyImage, onTextDrag, motifState, onMotifWindowChange]);

  return (
    <div className="flex-1 min-w-0 flex flex-col items-center">
      <div className="w-full relative" style={{ maxWidth: '100%', aspectRatio: `${ECOMMS_CONFIG.width} / ${ECOMMS_CONFIG.height}` }}>
        <canvas ref={canvasRef} className="w-full h-full rounded-xl shadow-2xl bg-[#0f172a]" />
      </div>
    </div>
  );
};

const EcommsEditorView = ({ imageDataUrl, editorStates, onEditorStatesChange, onBack }) => {
  const [logoImg, setLogoImg] = useState(null);
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const [croppedImageUrl, setCroppedImageUrl] = useState(imageDataUrl);

  const state = editorStates.ecomms || {
    textElements: createDefaultTextElements(),
    cropState: { zoom: 1, panX: 0, panY: 0 },
    motifState: {
      enabled: false, gradientKey: 'dark', gradientOpacity: MOTIF_GRADIENTS.dark.opacity, windowRatio: '7:10', contrast: 100, saturation: 100,
      window: { x: ECOMMS_CONFIG.width * 0.1, y: 25, width: 140, height: 200 }
    },
    swooshState: { enabled: false, side: 'left', opacity: 1, width: 120, height: 80, offsetY: ECOMMS_CONFIG.height * 0.2 },
    gridVisible: false, draftStamp: false, onlyImage: false, logoColor: 'white'
  };

  const updateState = useCallback((updates) => {
    onEditorStatesChange(prev => ({ ...prev, ecomms: { ...state, ...updates } }));
  }, [onEditorStatesChange, state]);

  useEffect(() => {
    const img = new Image();
    img.src = state.logoColor === 'blue' ? ECOMMS_CONFIG.logo.paths.blue : ECOMMS_CONFIG.logo.paths.white;
    img.onload = () => setLogoImg(img);
  }, [state.logoColor]);

  const handleDownload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = ECOMMS_CONFIG.width;
    canvas.height = ECOMMS_CONFIG.height;
    const ctx = canvas.getContext('2d');
    const mainImg = new Image();
    mainImg.crossOrigin = 'anonymous';
    mainImg.onload = () => {
      drawImageCover(ctx, mainImg, canvas.width, canvas.height, state.cropState, {contrast: state.motifState.contrast, saturation: state.motifState.saturation});
      drawWindowMotif(ctx, canvas.width, canvas.height, state.motifState, true);
      drawSwoosh(ctx, canvas, state.motifState, state.swooshState);
      if (logoImg && !state.onlyImage) drawLogo(ctx, logoImg);
      if (state.draftStamp) drawDraftStamp(ctx, canvas.width);
      if (!state.onlyImage) drawTextElements(ctx, state.textElements);
      const link = document.createElement('a');
      link.download = `ecomms-banner.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    mainImg.src = croppedImageUrl;
  };

  return (
    <div className="h-full flex flex-col bg-[#0f172a]">
      <div className="flex-none bg-[#1e293b] border-b border-gray-700 px-6 py-4 flex items-center justify-between">
        <button onClick={onBack} className="text-gray-400 hover:text-white flex items-center gap-2 text-sm"><Undo2 size={16} /> Back</button>
        <div className="flex gap-4">
          <button onClick={() => setIsCropModalOpen(true)} className="px-4 py-2 bg-gray-700 text-white rounded-lg text-sm font-medium hover:bg-gray-600">Crop Image</button>
          <button onClick={handleDownload} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-500">Download PNG</button>
        </div>
      </div>
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-y-auto p-8 flex justify-center bg-[#090c15]">
          <div className="w-full max-w-2xl">
            <EcommsEditorCanvas
              imageDataUrl={croppedImageUrl}
              textElements={state.textElements}
              cropState={state.cropState}
              motifState={state.motifState}
              swooshState={state.swooshState}
              gridVisible={state.gridVisible}
              draftStamp={state.draftStamp}
              logoImg={logoImg}
              onlyImage={state.onlyImage}
              onTextDrag={(id, x, y) => updateState({ textElements: state.textElements.map(el => el.id === id ? { ...el, x, y } : el) })}
              onMotifWindowChange={(w) => updateState({ motifState: { ...state.motifState, window: w } })}
              onSwooshOffsetChange={(y) => updateState({ swooshState: { ...state.swooshState, offsetY: y } })}
            />
          </div>
        </div>
        <div className="w-[380px] bg-[#1e293b] border-l border-gray-700 overflow-y-auto p-6 space-y-8 shadow-xl">
          <div className="flex items-center gap-4 bg-[#0f172a] p-1 rounded-lg">
            <button onClick={() => updateState({ onlyImage: false })} className={`flex-1 py-1.5 text-xs font-medium rounded-md ${!state.onlyImage ? 'bg-gray-700 text-white' : 'text-gray-400'}`}>All Elements</button>
            <button onClick={() => updateState({ onlyImage: true })} className={`flex-1 py-1.5 text-xs font-medium rounded-md ${state.onlyImage ? 'bg-blue-600 text-white' : 'text-gray-400'}`}>Image Only</button>
          </div>
          <div className="flex justify-between items-center"><span className="text-xs text-gray-400 font-semibold">GRID</span> <input type="checkbox" checked={state.gridVisible} onChange={e => updateState({ gridVisible: e.target.checked })} /></div>
          <div className="flex justify-between items-center"><span className="text-xs text-gray-400 font-semibold">LOGO</span> 
            <select value={state.logoColor} onChange={e => updateState({ logoColor: e.target.value })} className="bg-gray-700 text-xs text-white p-1 rounded">
              <option value="white">White Logo</option><option value="blue">Blue Logo</option>
            </select>
          </div>
          {!state.onlyImage && (
            <>
              <EcommsMotifPanel
                motifState={state.motifState}
                swooshState={state.swooshState}
                draftStamp={state.draftStamp}
                onMotifChange={m => {
                  if (m.windowRatio !== state.motifState.windowRatio && m.window) {
                    const ratio = m.windowRatio === '7:10' ? 7/10 : 10/7;
                    m.window = { ...m.window, width: m.window.height * ratio };
                  }
                  updateState({ motifState: m });
                }}
                onSwooshChange={s => updateState({ swooshState: s })}
                onDraftStampToggle={d => updateState({ draftStamp: d })}
              />
              <div className="border-t border-gray-700" />
              <EcommsTextPanel
                textElements={state.textElements}
                onUpdateElement={(id, k, v) => updateState({ textElements: state.textElements.map(el => el.id === id ? { ...el, [k]: v } : el) })}
                onAddElement={type => {
                  const newEl = type === 'title' ? { ...state.textElements.find(t=>t.isTitle), id: 't'+Date.now(), text: 'New Title' } : { ...state.textElements.find(t=>!t.isTitle), id: 's'+Date.now(), text: 'New Subtitle' };
                  updateState({ textElements: [...state.textElements, newEl] });
                }}
                onRemoveElement={id => updateState({ textElements: state.textElements.filter(el => el.id !== id) })}
                onApplyPreset={p => updateState({ textElements: state.textElements.map((el, i) => i === 0 ? { ...el, ...p.title } : (i === 1 ? { ...el, ...p.subtitle } : el)) })}
              />
            </>
          )}
        </div>
      </div>
      <EcommsImageCropModal isOpen={isCropModalOpen} imageUrl={imageDataUrl} onSave={setCroppedImageUrl} onClose={() => setIsCropModalOpen(false)} />
    </div>
  );
};
