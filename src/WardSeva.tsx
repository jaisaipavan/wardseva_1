import { useState, useEffect } from "react";

// ─── TYPES ──────────────────────────────────────────────────────────────────

type Screen =
  | "landing"
  | "login"
  | "home"
  | "report"
  | "ward"
  | "complaint"
  | "admin"
  | "community"
  | "wardprofile";

type ComplaintStatus = "Pending" | "In Progress" | "Resolved" | "Escalated";
type ComplaintCategory =
  | "Pothole"
  | "Drainage"
  | "Streetlight"
  | "Garbage"
  | "Water Supply"
  | "Other";

interface Complaint {
  id: string;
  title: string;
  category: ComplaintCategory;
  status: ComplaintStatus;
  location: string;
  ward: string;
  timestamp: Date;
  supports: number;
  supported: boolean;
  image: string;
  description: string;
  reportedBy: string;
  adminNote?: string;
}

interface CommunityPost {
  id: string;
  title: string;
  body: string;
  author: string;
  timestamp: Date;
  type: "event" | "announcement" | "notice";
}

interface WardStats {
  name: string;
  wardNo: string;
  totalComplaints: number;
  resolved: number;
  pending: number;
  escalated: number;
  flagged: boolean;
  area: string;
  officer: string;
  responseRate: number;
}

// ─── MOCK DATA ───────────────────────────────────────────────────────────────

const COMPLAINTS: Complaint[] = [
  {
    id: "WS-2024-001",
    title: "Large pothole near bus stop on MG Road",
    category: "Pothole",
    status: "In Progress",
    location: "MG Road, Ward 14",
    ward: "14",
    timestamp: new Date(Date.now() - 86400000 * 3),
    supports: 47,
    supported: false,
    image: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=400&q=80",
    description:
      "A massive pothole approximately 1.5 feet wide has formed near the Rama Bus Stop. Multiple two-wheelers have already met with accidents. Immediate repair required.",
    reportedBy: "Ravi Kumar",
  },
  {
    id: "WS-2024-002",
    title: "Broken streetlight — entire lane in darkness",
    category: "Streetlight",
    status: "Pending",
    location: "Kalapalli Street, Ward 14",
    ward: "14",
    timestamp: new Date(Date.now() - 86400000 * 67),
    supports: 23,
    supported: true,
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80",
    description:
      "Three consecutive streetlights on Kalapalli Street are non-functional for the past two months. Women residents feel unsafe walking at night.",
    reportedBy: "Sunita Devi",
  },
  {
    id: "WS-2024-003",
    title: "Overflowing drainage near school",
    category: "Drainage",
    status: "Pending",
    location: "ZP School Lane, Ward 14",
    ward: "14",
    timestamp: new Date(Date.now() - 86400000 * 12),
    supports: 89,
    supported: false,
    image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=400&q=80",
    description:
      "Drainage overflow is creating a health hazard in front of the Zilla Parishad School. Children are wading through dirty water every morning.",
    reportedBy: "Mohammed Aziz",
  },
  {
    id: "WS-2024-004",
    title: "Garbage pile not cleared for 10 days",
    category: "Garbage",
    status: "Resolved",
    location: "Nehru Colony, Ward 14",
    ward: "14",
    timestamp: new Date(Date.now() - 86400000 * 15),
    supports: 14,
    supported: false,
    image: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&q=80",
    description: "Garbage dump at Nehru Colony junction not cleared. Strong odor affecting residents.",
    reportedBy: "Lakshmi Prasad",
    adminNote: "Cleared on 18th. Route schedule updated.",
  },
];

const COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: "CP-001",
    title: "Ganesh Chaturthi Celebrations — Ward 14 Committee",
    body: "All residents are invited to the ward-level Ganesh Chaturthi celebrations at Central Park on September 7th, 6 PM onwards. Folk dances, community dinner, and cultural programs.",
    author: "Ward 14 Cultural Committee",
    timestamp: new Date(Date.now() - 86400000 * 1),
    type: "event",
  },
  {
    id: "CP-002",
    title: "Water supply disruption — Aug 20 maintenance",
    body: "Water supply will be disrupted from 9 AM to 3 PM on August 20th for pipeline maintenance work near RTC Colony. Please store water accordingly.",
    author: "GVMC Water Department",
    timestamp: new Date(Date.now() - 86400000 * 2),
    type: "notice",
  },
  {
    id: "CP-003",
    title: "Free Health Camp — Diabetes & BP Screening",
    body: "A free health camp will be conducted at Ward 14 Community Hall on Saturday, 8 AM – 1 PM. All residents above 40 are encouraged to attend.",
    author: "PHC Ward 14",
    timestamp: new Date(Date.now() - 86400000 * 4),
    type: "announcement",
  },
];

const WARD_STATS: WardStats = {
  name: "Gopalapatnam",
  wardNo: "14",
  totalComplaints: 87,
  resolved: 52,
  pending: 28,
  escalated: 7,
  flagged: true,
  area: "Gopalapatnam, Visakhapatnam",
  officer: "Sri. K. Venkata Rao",
  responseRate: 72,
};

const ALL_WARDS: WardStats[] = [
  { ...WARD_STATS },
  {
    name: "Dwaraka Nagar",
    wardNo: "7",
    totalComplaints: 34,
    resolved: 30,
    pending: 4,
    escalated: 0,
    flagged: false,
    area: "Dwaraka Nagar",
    officer: "Sri. R. Murthy",
    responseRate: 94,
  },
  {
    name: "MVP Colony",
    wardNo: "21",
    totalComplaints: 112,
    resolved: 60,
    pending: 45,
    escalated: 7,
    flagged: true,
    area: "MVP Colony, Sector 1–11",
    officer: "Smt. P. Padmavathi",
    responseRate: 58,
  },
  {
    name: "Seethammadhara",
    wardNo: "5",
    totalComplaints: 28,
    resolved: 26,
    pending: 2,
    escalated: 0,
    flagged: false,
    area: "Seethammadhara",
    officer: "Sri. A. Krishnamurthy",
    responseRate: 97,
  },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function timeAgo(date: Date): string {
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  const days = Math.floor(diff / 86400);
  return `${days}d ago`;
}

function isOld(date: Date): boolean {
  return (Date.now() - date.getTime()) / 86400000 > 60;
}

const STATUS_COLORS: Record<ComplaintStatus, string> = {
  Pending: "#E65100",
  "In Progress": "#F57C00",
  Resolved: "#2E7D32",
  Escalated: "#B71C1C",
};

const CAT_ICONS: Record<ComplaintCategory, string> = {
  Pothole: "🕳️",
  Drainage: "🚿",
  Streetlight: "💡",
  Garbage: "🗑️",
  "Water Supply": "💧",
  Other: "📌",
};

// ─── STYLES ──────────────────────────────────────────────────────────────────

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Nunito:wght@400;500;600;700;800;900&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --orange:     #E65100;
    --orange-l:   #FF6D00;
    --orange-ll:  #FFF3E0;
    --orange-mid: #FF8F00;
    --green:      #2E7D32;
    --green-l:    #E8F5E9;
    --brown:      #4E342E;
    --brown-l:    #EFEBE9;
    --red:        #C62828;
    --red-l:      #FFEBEE;
    --amber:      #F57C00;
    --amber-l:    #FFF8E1;
    --black:      #1A1A1A;
    --grey-9:     #212121;
    --grey-7:     #424242;
    --grey-5:     #9E9E9E;
    --grey-2:     #F5F5F5;
    --grey-1:     #FAFAFA;
    --white:      #FFFFFF;
    --border:     #E0E0E0;
    --shadow-sm:  0 1px 4px rgba(0,0,0,0.08);
    --shadow-md:  0 4px 16px rgba(0,0,0,0.10);
    --shadow-lg:  0 8px 32px rgba(0,0,0,0.12);
    --radius-sm:  8px;
    --radius-md:  14px;
    --radius-lg:  20px;
    --font-head:  'DM Serif Display', serif;
    --font-body:  'Nunito', sans-serif;
  }

  body {
    font-family: var(--font-body);
    background: var(--grey-1);
    color: var(--black);
    -webkit-font-smoothing: antialiased;
  }

  .app-shell {
    max-width: 430px;
    margin: 0 auto;
    min-height: 100vh;
    background: var(--white);
    position: relative;
    overflow: hidden;
    box-shadow: var(--shadow-lg);
  }

  /* ── SCROLLABLE CONTENT ── */
  .screen-content {
    padding-bottom: 80px;
    overflow-y: auto;
    min-height: 100vh;
  }

  /* ── BOTTOM NAV ── */
  .bottom-nav {
    position: fixed;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 430px;
    background: var(--white);
    border-top: 1.5px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-around;
    height: 68px;
    z-index: 100;
    padding: 0 8px;
  }

  .bnav-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    cursor: pointer;
    padding: 8px 14px;
    border-radius: 12px;
    transition: background 0.15s;
    font-size: 10px;
    font-weight: 700;
    color: var(--grey-5);
    border: none;
    background: none;
    font-family: var(--font-body);
    letter-spacing: 0.3px;
  }
  .bnav-item.active { color: var(--orange); }
  .bnav-item .icon { font-size: 22px; line-height:1; }
  .bnav-fab {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: var(--orange);
    color: var(--white);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 26px;
    box-shadow: 0 4px 16px rgba(230,81,0,0.4);
    cursor: pointer;
    border: none;
    margin-top: -20px;
    transition: transform 0.15s, box-shadow 0.15s;
  }
  .bnav-fab:hover { transform: scale(1.07); box-shadow: 0 6px 22px rgba(230,81,0,0.5); }

  /* ── TOPBAR ── */
  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px 12px;
    background: var(--white);
    border-bottom: 1px solid var(--border);
    position: sticky;
    top: 0;
    z-index: 50;
  }
  .topbar-logo {
    font-family: var(--font-head);
    font-size: 22px;
    color: var(--orange);
    letter-spacing: -0.5px;
    display: flex; align-items: center; gap: 6px;
  }
  .topbar-logo span { color: var(--brown); }
  .topbar-ward-pill {
    background: var(--orange-ll);
    color: var(--orange);
    font-size: 11px;
    font-weight: 800;
    padding: 4px 10px;
    border-radius: 20px;
    letter-spacing: 0.5px;
  }
  .topbar-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: var(--brown);
    color: var(--white);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    font-size: 14px;
    cursor: pointer;
  }

  /* ── HERO BANNER ── */
  .hero-banner {
    background: linear-gradient(135deg, var(--orange) 0%, #BF360C 100%);
    padding: 28px 20px 32px;
    color: var(--white);
    position: relative;
    overflow: hidden;
  }
  .hero-banner::after {
    content: '';
    position: absolute;
    right: -40px; top: -40px;
    width: 180px; height: 180px;
    border-radius: 50%;
    background: rgba(255,255,255,0.07);
  }
  .hero-banner::before {
    content: '';
    position: absolute;
    right: 20px; bottom: -20px;
    width: 100px; height: 100px;
    border-radius: 50%;
    background: rgba(255,255,255,0.05);
  }
  .hero-greeting {
    font-size: 13px;
    opacity: 0.85;
    font-weight: 600;
    letter-spacing: 0.3px;
  }
  .hero-name {
    font-family: var(--font-head);
    font-size: 26px;
    margin: 2px 0 8px;
    letter-spacing: -0.5px;
  }
  .hero-ward-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: rgba(255,255,255,0.18);
    border: 1px solid rgba(255,255,255,0.25);
    border-radius: 20px;
    padding: 4px 12px;
    font-size: 12px;
    font-weight: 700;
    backdrop-filter: blur(4px);
  }

  /* ── STAT STRIP ── */
  .stat-strip {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    padding: 16px 16px 0;
  }
  .stat-card {
    background: var(--white);
    border: 1.5px solid var(--border);
    border-radius: var(--radius-md);
    padding: 14px 10px;
    text-align: center;
    box-shadow: var(--shadow-sm);
  }
  .stat-card .val {
    font-family: var(--font-head);
    font-size: 26px;
    color: var(--orange);
    line-height: 1;
  }
  .stat-card .lbl {
    font-size: 10px;
    color: var(--grey-5);
    font-weight: 700;
    letter-spacing: 0.4px;
    margin-top: 4px;
    text-transform: uppercase;
  }

  /* ── SECTION HEADERS ── */
  .section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 16px 10px;
  }
  .section-head h2 {
    font-family: var(--font-head);
    font-size: 18px;
    color: var(--black);
    letter-spacing: -0.3px;
  }
  .see-all {
    font-size: 12px;
    color: var(--orange);
    font-weight: 700;
    cursor: pointer;
    letter-spacing: 0.3px;
    border: none; background: none;
    font-family: var(--font-body);
  }

  /* ── COMPLAINT CARD ── */
  .complaint-card {
    margin: 0 16px 12px;
    background: var(--white);
    border: 1.5px solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
    box-shadow: var(--shadow-sm);
    cursor: pointer;
    transition: box-shadow 0.2s, transform 0.15s;
  }
  .complaint-card:hover { box-shadow: var(--shadow-md); transform: translateY(-1px); }
  .complaint-card.escalated { border-color: var(--red); }
  .complaint-card.hot { border-color: var(--orange); }
  .card-img {
    width: 100%;
    height: 150px;
    object-fit: cover;
    display: block;
    background: var(--grey-2);
  }
  .card-body { padding: 12px 14px; }
  .card-meta {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 6px;
    flex-wrap: wrap;
  }
  .cat-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: var(--orange-ll);
    color: var(--orange);
    font-size: 10px;
    font-weight: 800;
    padding: 3px 8px;
    border-radius: 20px;
    letter-spacing: 0.3px;
    text-transform: uppercase;
  }
  .status-pill {
    font-size: 10px;
    font-weight: 800;
    padding: 3px 8px;
    border-radius: 20px;
    letter-spacing: 0.3px;
    text-transform: uppercase;
  }
  .old-badge {
    font-size: 9px;
    font-weight: 800;
    background: var(--red-l);
    color: var(--red);
    padding: 2px 7px;
    border-radius: 20px;
    letter-spacing: 0.3px;
    text-transform: uppercase;
  }
  .card-title {
    font-size: 14px;
    font-weight: 700;
    color: var(--black);
    line-height: 1.4;
    margin-bottom: 8px;
  }
  .card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid var(--grey-2);
  }
  .card-loc {
    font-size: 11px;
    color: var(--grey-5);
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 3px;
  }
  .support-btn {
    display: flex;
    align-items: center;
    gap: 5px;
    background: var(--orange-ll);
    color: var(--orange);
    border: 1.5px solid var(--orange);
    border-radius: 20px;
    padding: 5px 12px;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
    font-family: var(--font-body);
  }
  .support-btn.active { background: var(--orange); color: var(--white); }
  .support-btn:hover { background: var(--orange); color: var(--white); }

  /* ── BUTTONS ── */
  .btn-primary {
    width: 100%;
    background: var(--orange);
    color: var(--white);
    border: none;
    border-radius: var(--radius-md);
    padding: 16px 24px;
    font-size: 16px;
    font-weight: 800;
    cursor: pointer;
    font-family: var(--font-body);
    letter-spacing: 0.2px;
    transition: background 0.15s, transform 0.1s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
  .btn-primary:hover { background: var(--orange-l); transform: translateY(-1px); }
  .btn-primary:active { transform: scale(0.98); }
  .btn-secondary {
    width: 100%;
    background: transparent;
    color: var(--orange);
    border: 2px solid var(--orange);
    border-radius: var(--radius-md);
    padding: 14px 24px;
    font-size: 15px;
    font-weight: 800;
    cursor: pointer;
    font-family: var(--font-body);
    transition: background 0.15s;
  }
  .btn-secondary:hover { background: var(--orange-ll); }

  /* ── LANDING PAGE ── */
  .landing-hero {
    min-height: 100vh;
    background: linear-gradient(170deg, #FFF3E0 0%, #FFFFFF 60%);
    display: flex;
    flex-direction: column;
    padding: 0 0 40px;
    position: relative;
    overflow: hidden;
  }
  .landing-top-bar {
    padding: 24px 24px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .landing-logo {
    font-family: var(--font-head);
    font-size: 28px;
    color: var(--orange);
    display: flex; align-items: center; gap: 8px;
  }
  .landing-logo .sub { color: var(--brown); font-size: 14px; font-family: var(--font-body); font-weight: 700; }
  .landing-main {
    flex: 1;
    padding: 32px 24px 0;
    position: relative;
    z-index: 2;
  }
  .landing-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: var(--orange-ll);
    color: var(--orange);
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 1px;
    text-transform: uppercase;
    padding: 5px 12px;
    border-radius: 20px;
    margin-bottom: 16px;
  }
  .landing-headline {
    font-family: var(--font-head);
    font-size: 36px;
    line-height: 1.15;
    color: var(--black);
    letter-spacing: -1px;
    margin-bottom: 14px;
  }
  .landing-headline span { color: var(--orange); }
  .landing-sub {
    font-size: 14px;
    color: var(--grey-7);
    line-height: 1.7;
    margin-bottom: 28px;
    font-weight: 500;
  }
  .feature-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 32px;
  }
  .feature-pill {
    background: var(--white);
    border: 1.5px solid var(--border);
    border-radius: 20px;
    padding: 7px 14px;
    font-size: 12px;
    font-weight: 700;
    color: var(--grey-7);
    display: flex; align-items: center; gap: 5px;
    box-shadow: var(--shadow-sm);
  }
  .city-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: var(--brown-l);
    color: var(--brown);
    font-size: 11px;
    font-weight: 800;
    padding: 4px 10px;
    border-radius: 20px;
    margin-bottom: 8px;
  }
  .landing-bg-circle {
    position: absolute;
    border-radius: 50%;
    opacity: 0.07;
    background: var(--orange);
  }

  /* ── LOGIN ── */
  .login-screen {
    min-height: 100vh;
    padding: 0;
    display: flex;
    flex-direction: column;
  }
  .login-hero {
    background: linear-gradient(135deg, var(--orange) 0%, #BF360C 100%);
    padding: 48px 28px 40px;
    color: var(--white);
    text-align: center;
    position: relative;
    overflow: hidden;
  }
  .login-hero-icon {
    font-size: 56px;
    margin-bottom: 12px;
    position: relative; z-index:1;
  }
  .login-hero h1 {
    font-family: var(--font-head);
    font-size: 28px;
    letter-spacing: -0.5px;
    margin-bottom: 6px;
    position: relative; z-index:1;
  }
  .login-hero p {
    font-size: 13px;
    opacity: 0.85;
    font-weight: 500;
    position: relative; z-index:1;
  }
  .login-form-area {
    flex: 1;
    background: var(--white);
    border-radius: 28px 28px 0 0;
    margin-top: -20px;
    padding: 32px 24px;
    position: relative;
    z-index: 2;
  }
  .input-group {
    margin-bottom: 18px;
  }
  .input-label {
    font-size: 12px;
    font-weight: 800;
    color: var(--grey-7);
    letter-spacing: 0.5px;
    text-transform: uppercase;
    margin-bottom: 8px;
    display: block;
  }
  .input-field {
    width: 100%;
    background: var(--grey-1);
    border: 1.5px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 14px 16px;
    font-size: 16px;
    font-family: var(--font-body);
    font-weight: 600;
    color: var(--black);
    outline: none;
    transition: border-color 0.15s;
    letter-spacing: 2px;
  }
  .input-field:focus { border-color: var(--orange); background: var(--white); }
  .otp-row {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 8px;
  }
  .otp-box {
    width: 100%;
    aspect-ratio: 1;
    background: var(--grey-1);
    border: 1.5px solid var(--border);
    border-radius: var(--radius-sm);
    font-size: 20px;
    font-weight: 800;
    text-align: center;
    font-family: var(--font-body);
    outline: none;
    transition: border-color 0.15s;
  }
  .otp-box:focus { border-color: var(--orange); background: var(--white); }
  .info-row {
    display: flex;
    align-items: center;
    gap: 8px;
    background: var(--orange-ll);
    border-radius: var(--radius-sm);
    padding: 10px 14px;
    margin-bottom: 20px;
    font-size: 12px;
    color: var(--orange);
    font-weight: 600;
  }

  /* ── REPORT PAGE ── */
  .report-hero {
    background: linear-gradient(135deg, var(--brown) 0%, #3E2723 100%);
    padding: 24px 20px 28px;
    color: var(--white);
  }
  .report-steps {
    display: flex;
    align-items: center;
    gap: 0;
    margin-top: 16px;
  }
  .step-dot {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: rgba(255,255,255,0.2);
    color: var(--white);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 800;
    border: 2px solid rgba(255,255,255,0.3);
    flex-shrink: 0;
  }
  .step-dot.active { background: var(--white); color: var(--brown); border-color: var(--white); }
  .step-dot.done { background: var(--green); border-color: var(--green); }
  .step-line {
    flex: 1;
    height: 2px;
    background: rgba(255,255,255,0.2);
  }
  .step-line.done { background: var(--green); }
  .upload-zone {
    border: 2px dashed var(--border);
    border-radius: var(--radius-md);
    padding: 32px 20px;
    text-align: center;
    background: var(--grey-1);
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s;
  }
  .upload-zone:hover { border-color: var(--orange); background: var(--orange-ll); }
  .upload-zone .icon { font-size: 40px; margin-bottom: 10px; }
  .upload-zone h3 { font-size: 15px; font-weight: 700; color: var(--black); }
  .upload-zone p { font-size: 12px; color: var(--grey-5); margin-top: 4px; font-weight: 500; }
  .ai-hint {
    display: flex;
    align-items: center;
    gap: 8px;
    background: linear-gradient(135deg, #FFF3E0, #FFF8E1);
    border: 1px solid var(--orange);
    border-radius: var(--radius-sm);
    padding: 10px 14px;
    margin-top: 10px;
    font-size: 12px;
    color: var(--brown);
    font-weight: 600;
  }
  .cat-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
  }
  .cat-btn {
    background: var(--grey-1);
    border: 2px solid var(--border);
    border-radius: var(--radius-md);
    padding: 14px 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    transition: all 0.15s;
    font-family: var(--font-body);
  }
  .cat-btn:hover, .cat-btn.active {
    border-color: var(--orange);
    background: var(--orange-ll);
  }
  .cat-btn .icon { font-size: 24px; }
  .cat-btn .lbl { font-size: 10px; font-weight: 800; color: var(--grey-7); letter-spacing: 0.3px; }
  .cat-btn.active .lbl { color: var(--orange); }
  .location-box {
    background: var(--grey-1);
    border: 1.5px solid var(--border);
    border-radius: var(--radius-md);
    padding: 14px;
    display: flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
  }
  .location-box .icon { font-size: 28px; }
  .location-box .text h4 { font-size: 13px; font-weight: 700; }
  .location-box .text p { font-size: 11px; color: var(--grey-5); font-weight: 500; margin-top: 2px; }
  .success-screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px 24px;
    text-align: center;
    min-height: 70vh;
  }
  .success-icon {
    width: 90px;
    height: 90px;
    border-radius: 50%;
    background: var(--green-l);
    border: 3px solid var(--green);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 44px;
    margin-bottom: 24px;
    animation: pop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  @keyframes pop { from { transform: scale(0); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  .success-id {
    background: var(--orange-ll);
    color: var(--orange);
    font-size: 14px;
    font-weight: 800;
    padding: 8px 20px;
    border-radius: 20px;
    margin: 12px 0 20px;
    letter-spacing: 1px;
  }

  /* ── WARD DASHBOARD ── */
  .ward-header {
    background: linear-gradient(135deg, var(--brown) 0%, #6D4C41 100%);
    padding: 24px 20px 28px;
    color: var(--white);
  }
  .ward-title {
    font-family: var(--font-head);
    font-size: 24px;
    letter-spacing: -0.5px;
    margin-bottom: 4px;
  }
  .ward-sub { font-size: 12px; opacity: 0.8; font-weight: 500; }
  .flagged-banner {
    background: var(--red-l);
    border: 1.5px solid var(--red);
    border-radius: var(--radius-sm);
    padding: 10px 14px;
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 12px 16px 0;
    font-size: 12px;
    font-weight: 700;
    color: var(--red);
  }
  .ward-stats-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    padding: 14px 16px 0;
  }
  .ward-stat {
    background: var(--white);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 10px 6px;
    text-align: center;
  }
  .ward-stat .val {
    font-family: var(--font-head);
    font-size: 20px;
    line-height: 1;
  }
  .ward-stat .lbl { font-size: 9px; color: var(--grey-5); font-weight: 700; letter-spacing: 0.4px; text-transform: uppercase; margin-top: 3px; }
  .filter-bar {
    display: flex;
    gap: 8px;
    padding: 14px 16px 0;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .filter-bar::-webkit-scrollbar { display: none; }
  .filter-chip {
    flex-shrink: 0;
    background: var(--grey-1);
    border: 1.5px solid var(--border);
    border-radius: 20px;
    padding: 7px 14px;
    font-size: 11px;
    font-weight: 800;
    color: var(--grey-7);
    cursor: pointer;
    transition: all 0.15s;
    letter-spacing: 0.3px;
    border: none;
    font-family: var(--font-body);
    background: var(--grey-2);
  }
  .filter-chip.active {
    background: var(--orange);
    color: var(--white);
  }
  .progress-bar-wrap {
    background: var(--grey-2);
    border-radius: 10px;
    height: 6px;
    margin-top: 8px;
    overflow: hidden;
  }
  .progress-bar-fill {
    height: 100%;
    border-radius: 10px;
    background: var(--green);
    transition: width 0.5s;
  }

  /* ── COMPLAINT DETAIL ── */
  .detail-img {
    width: 100%;
    height: 220px;
    object-fit: cover;
    display: block;
  }
  .detail-body { padding: 20px; }
  .detail-status-row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 12px;
  }
  .detail-title {
    font-family: var(--font-head);
    font-size: 22px;
    line-height: 1.2;
    color: var(--black);
    letter-spacing: -0.5px;
    margin-bottom: 12px;
  }
  .detail-info-row {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: var(--grey-5);
    font-weight: 600;
    margin-bottom: 6px;
  }
  .timeline {
    margin-top: 20px;
    padding-top: 20px;
    border-top: 1px solid var(--grey-2);
  }
  .timeline-item {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
    align-items: flex-start;
  }
  .tl-dot {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
  }
  .tl-content h4 { font-size: 13px; font-weight: 700; }
  .tl-content p { font-size: 11px; color: var(--grey-5); font-weight: 500; margin-top: 2px; }
  .large-support-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background: var(--orange-ll);
    border: 2px solid var(--orange);
    color: var(--orange);
    border-radius: var(--radius-md);
    padding: 14px;
    font-size: 16px;
    font-weight: 800;
    cursor: pointer;
    width: 100%;
    transition: all 0.15s;
    font-family: var(--font-body);
  }
  .large-support-btn.active { background: var(--orange); color: var(--white); }

  /* ── ADMIN ── */
  .admin-header {
    background: linear-gradient(135deg, var(--black) 0%, var(--grey-9) 100%);
    padding: 24px 20px;
    color: var(--white);
  }
  .admin-eye {
    font-size: 10px;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    opacity: 0.6;
    font-weight: 700;
    margin-bottom: 4px;
  }
  .admin-title {
    font-family: var(--font-head);
    font-size: 24px;
    letter-spacing: -0.5px;
  }
  .admin-metric-row {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    padding: 16px;
  }
  .admin-metric {
    background: var(--white);
    border: 1.5px solid var(--border);
    border-radius: var(--radius-md);
    padding: 16px;
    box-shadow: var(--shadow-sm);
  }
  .admin-metric .icon { font-size: 24px; margin-bottom: 8px; display: block; }
  .admin-metric .val {
    font-family: var(--font-head);
    font-size: 28px;
    line-height: 1;
  }
  .admin-metric .lbl { font-size: 11px; color: var(--grey-5); font-weight: 700; letter-spacing: 0.3px; margin-top: 4px; text-transform: uppercase; }
  .ward-admin-card {
    margin: 0 16px 12px;
    background: var(--white);
    border: 1.5px solid var(--border);
    border-radius: var(--radius-md);
    padding: 14px;
    box-shadow: var(--shadow-sm);
    cursor: pointer;
    transition: box-shadow 0.15s;
  }
  .ward-admin-card:hover { box-shadow: var(--shadow-md); }
  .ward-admin-card.flagged { border-color: var(--red); }
  .ward-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
  .ward-name { font-size: 15px; font-weight: 800; }
  .bad-gov-badge {
    background: var(--red-l);
    color: var(--red);
    font-size: 9px;
    font-weight: 900;
    padding: 3px 8px;
    border-radius: 20px;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }
  .ward-mini-stats { display: flex; gap: 12px; }
  .mini-stat { font-size: 11px; font-weight: 700; color: var(--grey-5); }
  .mini-stat span { color: var(--black); font-weight: 800; }

  /* ── COMMUNITY ── */
  .community-post-card {
    margin: 0 16px 12px;
    background: var(--white);
    border: 1.5px solid var(--border);
    border-radius: var(--radius-md);
    padding: 16px;
    box-shadow: var(--shadow-sm);
  }
  .post-type-badge {
    font-size: 10px;
    font-weight: 800;
    padding: 3px 10px;
    border-radius: 20px;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    display: inline-block;
    margin-bottom: 8px;
  }
  .event-badge { background: #E3F2FD; color: #1565C0; }
  .notice-badge { background: var(--red-l); color: var(--red); }
  .announcement-badge { background: var(--green-l); color: var(--green); }
  .post-title { font-size: 14px; font-weight: 800; color: var(--black); margin-bottom: 6px; line-height: 1.4; }
  .post-body { font-size: 12px; color: var(--grey-7); line-height: 1.6; font-weight: 500; }
  .post-footer { display: flex; align-items: center; justify-content: space-between; margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--grey-2); }
  .post-author { font-size: 11px; font-weight: 700; color: var(--grey-5); }

  /* ── WARD PROFILE ── */
  .ward-profile-hero {
    background: linear-gradient(135deg, var(--brown) 0%, var(--orange) 100%);
    padding: 28px 20px 40px;
    color: var(--white);
    text-align: center;
    position: relative;
    overflow: hidden;
  }
  .ward-profile-badge {
    display: inline-block;
    background: rgba(255,255,255,0.18);
    border: 1px solid rgba(255,255,255,0.3);
    border-radius: 20px;
    padding: 4px 14px;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 1px;
    margin-bottom: 12px;
    text-transform: uppercase;
  }
  .ward-profile-name {
    font-family: var(--font-head);
    font-size: 30px;
    letter-spacing: -0.5px;
    margin-bottom: 8px;
  }
  .info-card {
    margin: 0 16px 12px;
    background: var(--white);
    border: 1.5px solid var(--border);
    border-radius: var(--radius-md);
    padding: 16px;
    box-shadow: var(--shadow-sm);
  }
  .info-card h3 { font-size: 14px; font-weight: 800; color: var(--black); margin-bottom: 12px; }
  .info-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
  .info-row:last-child { margin-bottom: 0; }
  .info-key { font-size: 12px; color: var(--grey-5); font-weight: 600; }
  .info-val { font-size: 12px; font-weight: 800; color: var(--black); }
  .donut-wrap { position: relative; display: flex; align-items: center; justify-content: center; }

  /* ── MISC ── */
  .back-btn {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 20px;
    padding: 4px;
    margin-right: 4px;
    color: var(--black);
    font-family: var(--font-body);
  }
  .section-divider {
    height: 8px;
    background: var(--grey-2);
    margin: 8px 0;
  }
  .empty-state {
    text-align: center;
    padding: 48px 24px;
    color: var(--grey-5);
  }
  .empty-state .icon { font-size: 48px; margin-bottom: 12px; }
  .empty-state h3 { font-size: 16px; font-weight: 700; color: var(--grey-7); }
  .empty-state p { font-size: 13px; margin-top: 6px; font-weight: 500; }
  .loading-bar {
    height: 3px;
    background: var(--orange);
    animation: loading 1.5s infinite;
    border-radius: 2px;
  }
  @keyframes loading {
    0% { width: 0%; margin-left: 0; }
    50% { width: 70%; margin-left: 15%; }
    100% { width: 0%; margin-left: 100%; }
  }
  .tag-row { display: flex; flex-wrap: wrap; gap: 6px; }
  .tag { background: var(--grey-2); color: var(--grey-7); font-size: 10px; font-weight: 700; padding: 4px 10px; border-radius: 20px; letter-spacing: 0.3px; }
  .divider { height: 1px; background: var(--border); margin: 16px 0; }
  .toast {
    position: fixed;
    bottom: 88px;
    left: 50%;
    transform: translateX(-50%);
    background: var(--black);
    color: var(--white);
    padding: 10px 22px;
    border-radius: 24px;
    font-size: 13px;
    font-weight: 700;
    z-index: 200;
    white-space: nowrap;
    box-shadow: var(--shadow-lg);
    animation: toast-in 0.3s cubic-bezier(0.34,1.56,0.64,1);
  }
  @keyframes toast-in { from { opacity:0; transform: translateX(-50%) translateY(20px); } to { opacity:1; transform: translateX(-50%) translateY(0); } }
`;

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

interface BottomNavProps {
  screen: Screen;
  setScreen: (s: Screen) => void;
  isAdmin: boolean;
}
function BottomNav({ screen, setScreen, isAdmin }: BottomNavProps) {
  if (
    screen === "landing" ||
    screen === "login" ||
    screen === "report" ||
    screen === "complaint"
  )
    return null;
  if (isAdmin)
    return (
      <nav className="bottom-nav">
        <button
          className={`bnav-item ${screen === "admin" ? "active" : ""}`}
          onClick={() => setScreen("admin")}
        >
          <span className="icon">🏛️</span>Overview
        </button>
        <button
          className={`bnav-item ${screen === "ward" ? "active" : ""}`}
          onClick={() => setScreen("ward")}
        >
          <span className="icon">📍</span>Wards
        </button>
        <button
          className={`bnav-item ${screen === "community" ? "active" : ""}`}
          onClick={() => setScreen("community")}
        >
          <span className="icon">📢</span>Posts
        </button>
        <button
          className={`bnav-item ${screen === "wardprofile" ? "active" : ""}`}
          onClick={() => setScreen("wardprofile")}
        >
          <span className="icon">⚙️</span>Settings
        </button>
      </nav>
    );
  return (
    <nav className="bottom-nav">
      <button
        className={`bnav-item ${screen === "home" ? "active" : ""}`}
        onClick={() => setScreen("home")}
      >
        <span className="icon">🏠</span>Home
      </button>
      <button
        className={`bnav-item ${screen === "ward" ? "active" : ""}`}
        onClick={() => setScreen("ward")}
      >
        <span className="icon">📍</span>Ward
      </button>
      <button className="bnav-fab" onClick={() => setScreen("report")}>
        ＋
      </button>
      <button
        className={`bnav-item ${screen === "community" ? "active" : ""}`}
        onClick={() => setScreen("community")}
      >
        <span className="icon">📢</span>Feed
      </button>
      <button
        className={`bnav-item ${screen === "wardprofile" ? "active" : ""}`}
        onClick={() => setScreen("wardprofile")}
      >
        <span className="icon">👤</span>Profile
      </button>
    </nav>
  );
}

function StatusPill({ status }: { status: ComplaintStatus }) {
  const bg: Record<ComplaintStatus, string> = {
    Pending: "#FFF3E0",
    "In Progress": "#FFF8E1",
    Resolved: "#E8F5E9",
    Escalated: "#FFEBEE",
  };
  return (
    <span
      className="status-pill"
      style={{ background: bg[status], color: STATUS_COLORS[status] }}
    >
      {status === "Pending" && "⏳ "}
      {status === "In Progress" && "🔧 "}
      {status === "Resolved" && "✅ "}
      {status === "Escalated" && "🚨 "}
      {status}
    </span>
  );
}

interface ComplaintCardProps {
  c: Complaint;
  onOpen: (c: Complaint) => void;
  onSupport: (id: string) => void;
}
function ComplaintCard({ c, onOpen, onSupport }: ComplaintCardProps) {
  return (
    <div
      className={`complaint-card ${isOld(c.timestamp) && c.status !== "Resolved" ? "escalated" : c.supports > 10 ? "hot" : ""}`}
      onClick={() => onOpen(c)}
    >
      <img src={c.image} alt={c.title} className="card-img" loading="lazy" />
      <div className="card-body">
        <div className="card-meta">
          <span className="cat-pill">
            {CAT_ICONS[c.category]} {c.category}
          </span>
          <StatusPill status={c.status} />
          {isOld(c.timestamp) && c.status !== "Resolved" && (
            <span className="old-badge">⚠️ 60+ Days</span>
          )}
        </div>
        <div className="card-title">{c.title}</div>
        <div className="card-footer">
          <span className="card-loc">
            📍 {c.location}
            <span style={{ marginLeft: 8, color: "var(--grey-5)" }}>
              · {timeAgo(c.timestamp)}
            </span>
          </span>
          <button
            className={`support-btn ${c.supported ? "active" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              onSupport(c.id);
            }}
          >
            👍 {c.supports}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── SCREENS ─────────────────────────────────────────────────────────────────

function LandingScreen({ setScreen }: { setScreen: (s: Screen) => void }) {
  return (
    <div className="landing-hero">
      <div
        className="landing-bg-circle"
        style={{ width: 300, height: 300, top: -100, right: -100 }}
      />
      <div
        className="landing-bg-circle"
        style={{ width: 200, height: 200, bottom: 80, left: -80 }}
      />
      <div className="landing-top-bar">
        <div className="landing-logo">
          🏛️ WardSeva
          <span className="sub">by GVMC</span>
        </div>
        <div className="city-badge">🌊 Visakhapatnam</div>
      </div>
      <div className="landing-main">
        <div className="landing-eyebrow">🇮🇳 Civic Tech Platform</div>
        <h1 className="landing-headline">
          Your Ward.
          <br />
          Your <span>Voice.</span>
          <br />
          Real Action.
        </h1>
        <p className="landing-sub">
          Report potholes, drainage issues, and broken streetlights directly to
          your ward officials. Track progress. Build accountability.
        </p>
        <div className="feature-pills">
          <div className="feature-pill">🕳️ Report Issues</div>
          <div className="feature-pill">📍 GPS Tracking</div>
          <div className="feature-pill">👍 Community Support</div>
          <div className="feature-pill">✅ Status Updates</div>
          <div className="feature-pill">📢 Ward Feed</div>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <button className="btn-primary" onClick={() => setScreen("login")}>
            🚀 Get Started Free
          </button>
        </div>
        <button
          className="btn-secondary"
          style={{ marginTop: 10 }}
          onClick={() => setScreen("admin")}
        >
          🏛️ Admin Login (GVMC)
        </button>
        <div
          style={{
            marginTop: 24,
            display: "flex",
            gap: 20,
            justifyContent: "center",
          }}
        >
          {[
            ["48K+", "Citizens"],
            ["142", "Wards"],
            ["72%", "Resolved"],
          ].map(([val, lbl]) => (
            <div key={lbl} style={{ textAlign: "center" }}>
              <div
                style={{
                  fontFamily: "var(--font-head)",
                  fontSize: 22,
                  color: "var(--orange)",
                }}
              >
                {val}
              </div>
              <div
                style={{ fontSize: 10, color: "var(--grey-5)", fontWeight: 700 }}
              >
                {lbl}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface LoginScreenProps {
  setScreen: (s: Screen) => void;
  setLoggedIn: (v: boolean) => void;
}
function LoginScreen({ setScreen, setLoggedIn }: LoginScreenProps) {
  const [step, setStep] = useState<"phone" | "otp" | "ward">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);

  function handleOtpChange(idx: number, val: string) {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[idx] = val.slice(-1);
    setOtp(next);
  }

  function handleLogin() {
    setLoggedIn(true);
    setScreen("home");
  }

  return (
    <div className="login-screen">
      <div className="login-hero">
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.08,
            backgroundImage:
              "repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 0, transparent 50%)",
            backgroundSize: "20px 20px",
          }}
        />
        <div className="login-hero-icon">🏛️</div>
        <h1>WardSeva</h1>
        <p>Citizen Portal — GVMC, Visakhapatnam</p>
      </div>
      <div className="login-form-area">
        {step === "phone" && (
          <>
            <div
              style={{
                fontFamily: "var(--font-head)",
                fontSize: 22,
                marginBottom: 6,
              }}
            >
              Enter your number
            </div>
            <p
              style={{
                fontSize: 13,
                color: "var(--grey-5)",
                fontWeight: 500,
                marginBottom: 24,
              }}
            >
              We'll send a 6-digit OTP to verify your identity.
            </p>
            <div className="info-row">
              ℹ️ Your phone number is used to assign you to your ward
              automatically.
            </div>
            <div className="input-group">
              <label className="input-label">Mobile Number</label>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                  background: "var(--grey-1)",
                  border: "1.5px solid var(--border)",
                  borderRadius: "var(--radius-sm)",
                  padding: "0 16px",
                }}
              >
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: "var(--grey-7)",
                  }}
                >
                  🇮🇳 +91
                </span>
                <input
                  className="input-field"
                  style={{
                    background: "transparent",
                    border: "none",
                    padding: "14px 0",
                    flex: 1,
                  }}
                  placeholder="98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  maxLength={10}
                  type="tel"
                />
              </div>
            </div>
            <button
              className="btn-primary"
              onClick={() => setStep("otp")}
              disabled={phone.length < 10}
              style={{ opacity: phone.length < 10 ? 0.5 : 1 }}
            >
              📲 Send OTP
            </button>
          </>
        )}
        {step === "otp" && (
          <>
            <div
              style={{
                fontFamily: "var(--font-head)",
                fontSize: 22,
                marginBottom: 6,
              }}
            >
              Enter OTP
            </div>
            <p
              style={{
                fontSize: 13,
                color: "var(--grey-5)",
                fontWeight: 500,
                marginBottom: 24,
              }}
            >
              Sent to +91 {phone}
            </p>
            <div className="loading-bar" style={{ marginBottom: 20 }} />
            <div className="otp-row" style={{ marginBottom: 20 }}>
              {otp.map((d, i) => (
                <input
                  key={i}
                  className="otp-box"
                  value={d}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  maxLength={1}
                  inputMode="numeric"
                />
              ))}
            </div>
            <button
              className="btn-primary"
              onClick={() => setStep("ward")}
            >
              ✓ Verify OTP
            </button>
            <p
              style={{
                textAlign: "center",
                marginTop: 14,
                fontSize: 12,
                color: "var(--grey-5)",
                fontWeight: 600,
              }}
            >
              Didn't receive?{" "}
              <span style={{ color: "var(--orange)", cursor: "pointer" }}>
                Resend in 30s
              </span>
            </p>
          </>
        )}
        {step === "ward" && (
          <>
            <div
              style={{
                textAlign: "center",
                paddingTop: 12,
                paddingBottom: 28,
              }}
            >
              <div style={{ fontSize: 48, marginBottom: 10 }}>🎉</div>
              <div
                style={{
                  fontFamily: "var(--font-head)",
                  fontSize: 22,
                  marginBottom: 8,
                }}
              >
                Ward Assigned!
              </div>
              <p
                style={{
                  fontSize: 13,
                  color: "var(--grey-5)",
                  fontWeight: 500,
                  marginBottom: 20,
                }}
              >
                Based on your location, you've been assigned to:
              </p>
              <div
                style={{
                  background: "var(--orange-ll)",
                  border: "2px solid var(--orange)",
                  borderRadius: "var(--radius-md)",
                  padding: "18px 24px",
                  marginBottom: 24,
                }}
              >
                <div
                  style={{
                    fontFamily: "var(--font-head)",
                    fontSize: 28,
                    color: "var(--orange)",
                  }}
                >
                  Ward 14
                </div>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: "var(--brown)",
                    marginTop: 2,
                  }}
                >
                  Gopalapatnam
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--grey-5)",
                    fontWeight: 600,
                    marginTop: 4,
                  }}
                >
                  GVMC Visakhapatnam
                </div>
              </div>
              <button className="btn-primary" onClick={handleLogin}>
                🚀 Enter WardSeva
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface HomeScreenProps {
  complaints: Complaint[];
  setScreen: (s: Screen) => void;
  setSelectedComplaint: (c: Complaint) => void;
  onSupport: (id: string) => void;
}
function HomeScreen({
  complaints,
  setScreen,
  setSelectedComplaint,
  onSupport,
}: HomeScreenProps) {
  const resolved = complaints.filter((c) => c.status === "Resolved").length;
  const pending = complaints.filter((c) => c.status === "Pending").length;
  const inprogress = complaints.filter(
    (c) => c.status === "In Progress"
  ).length;

  function openComplaint(c: Complaint) {
    setSelectedComplaint(c);
    setScreen("complaint");
  }

  return (
    <div className="screen-content">
      <div className="hero-banner">
        <div className="hero-greeting">Good morning 👋</div>
        <div className="hero-name">Ravi Kumar</div>
        <div
          className="hero-ward-badge"
          onClick={() => setScreen("wardprofile")}
          style={{ cursor: "pointer" }}
        >
          📍 Ward 14 — Gopalapatnam ›
        </div>
      </div>

      <div className="stat-strip">
        <div className="stat-card">
          <div className="val">{complaints.length}</div>
          <div className="lbl">Total</div>
        </div>
        <div className="stat-card">
          <div className="val" style={{ color: "var(--green)" }}>
            {resolved}
          </div>
          <div className="lbl">Resolved</div>
        </div>
        <div className="stat-card">
          <div className="val" style={{ color: "var(--amber)" }}>
            {pending + inprogress}
          </div>
          <div className="lbl">Active</div>
        </div>
      </div>

      <div
        style={{
          margin: "14px 16px 0",
          background: "var(--orange-ll)",
          border: "1.5px solid var(--orange)",
          borderRadius: "var(--radius-md)",
          padding: "14px 16px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
        onClick={() => setScreen("report")}
      >
        <div>
          <div
            style={{
              fontSize: 14,
              fontWeight: 800,
              color: "var(--orange)",
              marginBottom: 2,
            }}
          >
            🕳️ Spot an Issue?
          </div>
          <div
            style={{
              fontSize: 12,
              color: "var(--brown)",
              fontWeight: 500,
            }}
          >
            Report it in under 10 seconds →
          </div>
        </div>
        <div
          style={{
            background: "var(--orange)",
            color: "var(--white)",
            width: 40,
            height: 40,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
            flexShrink: 0,
          }}
        >
          ＋
        </div>
      </div>

      <div className="section-head">
        <h2>Recent in Ward 14</h2>
        <button className="see-all" onClick={() => setScreen("ward")}>
          View all →
        </button>
      </div>

      {complaints.map((c) => (
        <ComplaintCard
          key={c.id}
          c={c}
          onOpen={openComplaint}
          onSupport={onSupport}
        />
      ))}
    </div>
  );
}

interface ReportScreenProps {
  setScreen: (s: Screen) => void;
  onSubmit: () => void;
}
function ReportScreen({ setScreen, onSubmit }: ReportScreenProps) {
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState<ComplaintCategory | null>(null);
  const [desc, setDesc] = useState("");
  const [locationSet, setLocationSet] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [aiDetected, setAiDetected] = useState(false);

  const steps = ["Photo", "Category", "Location", "Details"];

  function handleImageUpload() {
    setTimeout(() => {
      setAiDetected(true);
      setCategory("Pothole");
    }, 1200);
    setStep(1);
  }

  function handleSubmit() {
    setSubmitted(true);
    onSubmit();
  }

  if (submitted) {
    return (
      <div className="screen-content">
        <div className="topbar">
          <button className="back-btn" onClick={() => setScreen("home")}>
            ✕
          </button>
          <div style={{ fontWeight: 800, fontSize: 16 }}>Report Issue</div>
          <div />
        </div>
        <div className="success-screen">
          <div className="success-icon">✅</div>
          <div
            style={{
              fontFamily: "var(--font-head)",
              fontSize: 26,
              marginBottom: 8,
            }}
          >
            Complaint Filed!
          </div>
          <p
            style={{
              fontSize: 14,
              color: "var(--grey-5)",
              fontWeight: 500,
              maxWidth: 280,
            }}
          >
            Your complaint has been submitted to Ward 14 authorities and GVMC.
          </p>
          <div className="success-id">WS-2024-{String(Math.floor(Math.random()*900)+100)}</div>
          <p
            style={{
              fontSize: 13,
              color: "var(--grey-7)",
              fontWeight: 600,
              margin: "0 0 28px",
            }}
          >
            📲 You'll receive SMS updates on resolution progress.
          </p>
          <button
            className="btn-primary"
            onClick={() => setScreen("home")}
            style={{ maxWidth: 280 }}
          >
            🏠 Back to Home
          </button>
          <button
            className="btn-secondary"
            style={{ marginTop: 10, maxWidth: 280 }}
            onClick={() => {
              setSubmitted(false);
              setStep(0);
              setCategory(null);
              setDesc("");
              setLocationSet(false);
              setAiDetected(false);
            }}
          >
            ＋ Report Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen-content">
      <div className="report-hero">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <button
            style={{
              background: "rgba(255,255,255,0.2)",
              border: "none",
              color: "#fff",
              width: 36,
              height: 36,
              borderRadius: "50%",
              cursor: "pointer",
              fontSize: 16,
            }}
            onClick={() => setScreen("home")}
          >
            ←
          </button>
          <div
            style={{
              fontFamily: "var(--font-head)",
              fontSize: 18,
              color: "#fff",
            }}
          >
            Report an Issue
          </div>
          <div style={{ width: 36 }} />
        </div>
        <div className="report-steps">
          {steps.map((s, i) => (
            <>
              <div
                key={s}
                className={`step-dot ${i < step ? "done" : i === step ? "active" : ""}`}
              >
                {i < step ? "✓" : i + 1}
              </div>
              {i < steps.length - 1 && (
                <div className={`step-line ${i < step ? "done" : ""}`} />
              )}
            </>
          ))}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 6,
          }}
        >
          {steps.map((s) => (
            <div
              key={s}
              style={{ fontSize: 9, color: "rgba(255,255,255,0.7)", fontWeight: 700, letterSpacing: 0.3 }}
            >
              {s}
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: "20px 16px" }}>
        {step === 0 && (
          <>
            <div
              style={{
                fontFamily: "var(--font-head)",
                fontSize: 20,
                marginBottom: 6,
              }}
            >
              Add a Photo
            </div>
            <p
              style={{
                fontSize: 13,
                color: "var(--grey-5)",
                fontWeight: 500,
                marginBottom: 16,
              }}
            >
              A clear photo helps officials verify and resolve the issue faster.
            </p>
            <div className="upload-zone" onClick={handleImageUpload}>
              <div className="icon">📸</div>
              <h3>Tap to take or upload photo</h3>
              <p>JPG, PNG up to 10MB · AI will detect issue type</p>
            </div>
            <div
              style={{
                margin: "12px 0",
                textAlign: "center",
                fontSize: 12,
                color: "var(--grey-5)",
                fontWeight: 600,
              }}
            >
              — or —
            </div>
            <button className="btn-secondary" onClick={() => setStep(1)}>
              Skip Photo (Not Recommended)
            </button>
          </>
        )}

        {step === 1 && (
          <>
            <div
              style={{
                fontFamily: "var(--font-head)",
                fontSize: 20,
                marginBottom: 6,
              }}
            >
              Issue Category
            </div>
            <p
              style={{
                fontSize: 13,
                color: "var(--grey-5)",
                fontWeight: 500,
                marginBottom: 12,
              }}
            >
              What kind of civic issue is it?
            </p>
            {aiDetected && (
              <div className="ai-hint">
                🤖 <strong>AI Detected:</strong> Looks like a{" "}
                <strong>Pothole</strong> — confirm or change below.
              </div>
            )}
            <div
              className="cat-grid"
              style={{ marginTop: aiDetected ? 12 : 0 }}
            >
              {(
                Object.keys(CAT_ICONS) as ComplaintCategory[]
              ).map((cat) => (
                <button
                  key={cat}
                  className={`cat-btn ${category === cat ? "active" : ""}`}
                  onClick={() => setCategory(cat)}
                >
                  <span className="icon">{CAT_ICONS[cat]}</span>
                  <span className="lbl">{cat}</span>
                </button>
              ))}
            </div>
            <button
              className="btn-primary"
              style={{ marginTop: 20 }}
              disabled={!category}
              onClick={() => setStep(2)}
            >
              Continue →
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <div
              style={{
                fontFamily: "var(--font-head)",
                fontSize: 20,
                marginBottom: 6,
              }}
            >
              Confirm Location
            </div>
            <p
              style={{
                fontSize: 13,
                color: "var(--grey-5)",
                fontWeight: 500,
                marginBottom: 16,
              }}
            >
              GPS location is auto-detected. You can refine it.
            </p>
            <div
              className="location-box"
              style={{
                background: locationSet ? "var(--green-l)" : "var(--grey-1)",
                border: `1.5px solid ${locationSet ? "var(--green)" : "var(--border)"}`,
                marginBottom: 12,
              }}
              onClick={() => setLocationSet(true)}
            >
              <span className="icon">{locationSet ? "✅" : "📍"}</span>
              <div className="text">
                <h4>
                  {locationSet
                    ? "MG Road, Ward 14, Gopalapatnam"
                    : "Tap to get GPS location"}
                </h4>
                <p>
                  {locationSet
                    ? "17.7231° N, 83.3012° E · Ward 14"
                    : "Allow location access for accurate reporting"}
                </p>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Nearby Landmark (Optional)</label>
              <input
                className="input-field"
                style={{ letterSpacing: 0 }}
                placeholder="e.g., Near Rama Bus Stop"
              />
            </div>
            <button
              className="btn-primary"
              disabled={!locationSet}
              onClick={() => setStep(3)}
            >
              Confirm Location →
            </button>
          </>
        )}

        {step === 3 && (
          <>
            <div
              style={{
                fontFamily: "var(--font-head)",
                fontSize: 20,
                marginBottom: 6,
              }}
            >
              Describe the Issue
            </div>
            <p
              style={{
                fontSize: 13,
                color: "var(--grey-5)",
                fontWeight: 500,
                marginBottom: 16,
              }}
            >
              More detail = faster resolution. But even 2 lines work!
            </p>
            <div className="input-group">
              <label className="input-label">Description</label>
              <textarea
                className="input-field"
                style={{
                  letterSpacing: 0,
                  minHeight: 100,
                  resize: "none",
                  lineHeight: 1.6,
                }}
                placeholder="e.g., Large pothole near bus stop, two-wheelers are falling..."
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
              />
            </div>
            <div
              style={{
                background: "var(--amber-l)",
                border: "1px solid var(--amber)",
                borderRadius: "var(--radius-sm)",
                padding: "10px 14px",
                marginBottom: 20,
                fontSize: 12,
                color: "var(--brown)",
                fontWeight: 600,
              }}
            >
              🔍 Checking for duplicate complaints nearby…{" "}
              <span style={{ color: "var(--green)", fontWeight: 800 }}>
                None found ✓
              </span>
            </div>
            <button
              className="btn-primary"
              onClick={handleSubmit}
            >
              📤 Submit Complaint
            </button>
          </>
        )}
      </div>
    </div>
  );
}

interface WardDashboardProps {
  complaints: Complaint[];
  setScreen: (s: Screen) => void;
  setSelectedComplaint: (c: Complaint) => void;
  onSupport: (id: string) => void;
}
function WardDashboard({
  complaints,
  setScreen,
  setSelectedComplaint,
  onSupport,
}: WardDashboardProps) {
  const [filter, setFilter] = useState("All");
  const filters = ["All", "Pending", "In Progress", "Resolved", "Hot 🔥", "Old ⚠️"];

  const filtered = complaints.filter((c) => {
    if (filter === "All") return true;
    if (filter === "Hot 🔥") return c.supports > 10;
    if (filter === "Old ⚠️") return isOld(c.timestamp) && c.status !== "Resolved";
    return c.status === filter;
  });

  const pct = Math.round(
    (WARD_STATS.resolved / WARD_STATS.totalComplaints) * 100
  );

  return (
    <div className="screen-content">
      <div className="ward-header">
        <div style={{ fontSize: 11, opacity: 0.7, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>
          GVMC · Public Dashboard
        </div>
        <div className="ward-title">Ward 14 — Gopalapatnam</div>
        <div className="ward-sub">
          👤 Sri. K. Venkata Rao · GVMC Visakhapatnam
        </div>
        <div
          style={{
            marginTop: 12,
            background: "rgba(255,255,255,0.1)",
            borderRadius: "var(--radius-sm)",
            padding: "8px 12px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 11,
              fontWeight: 700,
              marginBottom: 4,
            }}
          >
            <span>Resolution Rate</span>
            <span>{pct}%</span>
          </div>
          <div
            style={{
              background: "rgba(255,255,255,0.2)",
              borderRadius: 10,
              height: 6,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: "100%",
                background: "#69F0AE",
                borderRadius: 10,
              }}
            />
          </div>
        </div>
      </div>

      {WARD_STATS.flagged && (
        <div className="flagged-banner">
          🚨 <strong>Bad Governance Zone</strong> — 10+ active complaints
          unresolved. Escalated to Municipal Commissioner.
        </div>
      )}

      <div className="ward-stats-row">
        <div className="ward-stat">
          <div className="val">{WARD_STATS.totalComplaints}</div>
          <div className="lbl">Total</div>
        </div>
        <div className="ward-stat">
          <div className="val" style={{ color: "var(--green)" }}>
            {WARD_STATS.resolved}
          </div>
          <div className="lbl">Resolved</div>
        </div>
        <div className="ward-stat">
          <div className="val" style={{ color: "var(--amber)" }}>
            {WARD_STATS.pending}
          </div>
          <div className="lbl">Pending</div>
        </div>
        <div className="ward-stat">
          <div className="val" style={{ color: "var(--red)" }}>
            {WARD_STATS.escalated}
          </div>
          <div className="lbl">Escalated</div>
        </div>
      </div>

      <div className="filter-bar">
        {filters.map((f) => (
          <button
            key={f}
            className={`filter-chip ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <div style={{ height: 14 }} />
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🎉</div>
          <h3>No complaints here!</h3>
          <p>All issues in this filter are resolved.</p>
        </div>
      ) : (
        filtered.map((c) => (
          <ComplaintCard
            key={c.id}
            c={c}
            onOpen={(complaint) => {
              setSelectedComplaint(complaint);
              setScreen("complaint");
            }}
            onSupport={onSupport}
          />
        ))
      )}
    </div>
  );
}

interface ComplaintDetailProps {
  complaint: Complaint;
  setScreen: (s: Screen) => void;
  onSupport: (id: string) => void;
  isAdmin: boolean;
}
function ComplaintDetail({
  complaint: c,
  setScreen,
  onSupport,
  isAdmin,
}: ComplaintDetailProps) {
  const [confirmed, setConfirmed] = useState(false);
  const [resolvedAdmin, setResolvedAdmin] = useState(c.status === "Resolved");

  return (
    <div className="screen-content">
      <div
        style={{ position: "relative", cursor: "pointer" }}
        onClick={() => setScreen(isAdmin ? "admin" : "ward")}
      >
        <img src={c.image} alt={c.title} className="detail-img" />
        <button
          style={{
            position: "absolute",
            top: 14,
            left: 14,
            background: "rgba(0,0,0,0.5)",
            border: "none",
            color: "#fff",
            width: 36,
            height: 36,
            borderRadius: "50%",
            cursor: "pointer",
            fontSize: 16,
          }}
        >
          ←
        </button>
        <div
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            background: "rgba(0,0,0,0.5)",
            color: "#fff",
            fontSize: 11,
            fontWeight: 700,
            padding: "4px 10px",
            borderRadius: 20,
          }}
        >
          📸 Report Photo
        </div>
      </div>

      <div className="detail-body">
        <div className="detail-status-row">
          <span className="cat-pill">
            {CAT_ICONS[c.category]} {c.category}
          </span>
          <StatusPill status={resolvedAdmin ? "Resolved" : c.status} />
          {isOld(c.timestamp) && c.status !== "Resolved" && (
            <span className="old-badge">⚠️ 60+ Days</span>
          )}
        </div>

        <div className="detail-title">{c.title}</div>

        <div className="detail-info-row">📍 {c.location}</div>
        <div className="detail-info-row">
          🆔 {c.id} · 🕐 {timeAgo(c.timestamp)}
        </div>
        <div className="detail-info-row">👤 Reported by {c.reportedBy}</div>

        <div className="divider" />

        <p
          style={{
            fontSize: 14,
            color: "var(--grey-7)",
            lineHeight: 1.7,
            fontWeight: 500,
          }}
        >
          {c.description}
        </p>

        <div className="divider" />

        {!isAdmin && (
          <>
            <button
              className={`large-support-btn ${c.supported ? "active" : ""}`}
              onClick={() => onSupport(c.id)}
              style={{ marginBottom: 10 }}
            >
              👍 {c.supported ? "Supported" : "Support This"} ·{" "}
              <strong>{c.supports}</strong> citizens agree
            </button>
            {c.status === "Resolved" && !confirmed && (
              <div
                style={{
                  background: "var(--green-l)",
                  border: "1.5px solid var(--green)",
                  borderRadius: "var(--radius-md)",
                  padding: 14,
                  marginBottom: 10,
                }}
              >
                <div
                  style={{
                    fontWeight: 800,
                    color: "var(--green)",
                    marginBottom: 6,
                    fontSize: 13,
                  }}
                >
                  ✅ Officials marked this as resolved. Is it actually fixed?
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    style={{
                      flex: 1,
                      background: "var(--green)",
                      color: "#fff",
                      border: "none",
                      borderRadius: "var(--radius-sm)",
                      padding: "10px",
                      fontWeight: 800,
                      cursor: "pointer",
                      fontFamily: "var(--font-body)",
                    }}
                    onClick={() => setConfirmed(true)}
                  >
                    ✓ Yes, Fixed
                  </button>
                  <button
                    style={{
                      flex: 1,
                      background: "var(--red-l)",
                      color: "var(--red)",
                      border: "1.5px solid var(--red)",
                      borderRadius: "var(--radius-sm)",
                      padding: "10px",
                      fontWeight: 800,
                      cursor: "pointer",
                      fontFamily: "var(--font-body)",
                    }}
                  >
                    ✗ Not Fixed
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {isAdmin && (
          <div
            style={{
              background: "var(--grey-1)",
              border: "1.5px solid var(--border)",
              borderRadius: "var(--radius-md)",
              padding: 16,
              marginBottom: 12,
            }}
          >
            <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 12 }}>
              🏛️ Admin Actions
            </div>
            <div className="input-group">
              <label className="input-label">Resolution Note</label>
              <textarea
                className="input-field"
                style={{
                  letterSpacing: 0,
                  minHeight: 70,
                  resize: "none",
                  lineHeight: 1.6,
                }}
                placeholder="Add details about repair work done..."
                defaultValue={c.adminNote}
              />
            </div>
            <div
              style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10 }}
            >
              <div
                style={{
                  flex: 1,
                  background: "var(--grey-2)",
                  border: "1.5px dashed var(--border)",
                  borderRadius: "var(--radius-sm)",
                  padding: "10px 14px",
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "var(--grey-5)",
                  textAlign: "center",
                }}
              >
                📸 Upload After-Repair Photo
              </div>
            </div>
            <button
              className="btn-primary"
              style={{ background: resolvedAdmin ? "var(--green)" : "var(--orange)" }}
              onClick={() => setResolvedAdmin(true)}
            >
              {resolvedAdmin ? "✅ Already Resolved" : "✅ Mark as Resolved"}
            </button>
          </div>
        )}

        <div className="timeline">
          <div
            style={{
              fontFamily: "var(--font-head)",
              fontSize: 16,
              marginBottom: 12,
            }}
          >
            Activity Timeline
          </div>
          {[
            {
              icon: "📝",
              bg: "var(--orange-ll)",
              text: `Reported by ${c.reportedBy}`,
              time: timeAgo(c.timestamp),
            },
            {
              icon: "👁️",
              bg: "var(--amber-l)",
              text: "Received by Ward 14 Office",
              time: "1 day later",
            },
            ...(c.status !== "Pending"
              ? [
                  {
                    icon: "🔧",
                    bg: "#E3F2FD",
                    text: "Assigned to maintenance team",
                    time: "2 days later",
                  },
                ]
              : []),
            ...(c.status === "Resolved"
              ? [
                  {
                    icon: "✅",
                    bg: "var(--green-l)",
                    text: c.adminNote || "Marked as resolved by GVMC",
                    time: "5 days later",
                  },
                ]
              : []),
          ].map((item, i) => (
            <div key={i} className="timeline-item">
              <div
                className="tl-dot"
                style={{ background: item.bg }}
              >
                {item.icon}
              </div>
              <div className="tl-content">
                <h4>{item.text}</h4>
                <p>{item.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AdminPanel({
  complaints,
  setScreen,
  setSelectedComplaint,
}: {
  complaints: Complaint[];
  setScreen: (s: Screen) => void;
  setSelectedComplaint: (c: Complaint) => void;
}) {
  const [wardFilter, setWardFilter] = useState("All");
  const flaggedCount = ALL_WARDS.filter((w) => w.flagged).length;
  const totalComplaints = ALL_WARDS.reduce((s, w) => s + w.totalComplaints, 0);
  const totalResolved = ALL_WARDS.reduce((s, w) => s + w.resolved, 0);
  const escalated = ALL_WARDS.reduce((s, w) => s + w.escalated, 0);

  return (
    <div className="screen-content">
      <div className="admin-header">
        <div className="admin-eye">GVMC Admin Panel</div>
        <div className="admin-title">Command Centre</div>
        <div
          style={{
            fontSize: 12,
            opacity: 0.7,
            marginTop: 2,
            fontWeight: 500,
          }}
        >
          Visakhapatnam Municipal Corporation
        </div>
      </div>

      <div className="admin-metric-row">
        <div className="admin-metric">
          <span className="icon">📋</span>
          <div className="val">{totalComplaints}</div>
          <div className="lbl">Total Reports</div>
        </div>
        <div className="admin-metric">
          <span className="icon" style={{ filter: "none" }}>
            ✅
          </span>
          <div className="val" style={{ color: "var(--green)" }}>
            {totalResolved}
          </div>
          <div className="lbl">Resolved</div>
        </div>
        <div className="admin-metric">
          <span className="icon">🚨</span>
          <div className="val" style={{ color: "var(--red)" }}>
            {escalated}
          </div>
          <div className="lbl">Escalated</div>
        </div>
        <div className="admin-metric">
          <span className="icon">⚠️</span>
          <div className="val" style={{ color: "var(--amber)" }}>
            {flaggedCount}
          </div>
          <div className="lbl">Bad Zones</div>
        </div>
      </div>

      <div
        style={{
          margin: "0 16px 14px",
          background: "var(--red-l)",
          border: "1.5px solid var(--red)",
          borderRadius: "var(--radius-md)",
          padding: 14,
        }}
      >
        <div
          style={{
            fontWeight: 800,
            fontSize: 13,
            color: "var(--red)",
            marginBottom: 8,
          }}
        >
          🚨 Escalation Alert
        </div>
        <p
          style={{
            fontSize: 12,
            color: "var(--red)",
            fontWeight: 500,
            lineHeight: 1.6,
          }}
        >
          Wards 14 & 21 flagged as <strong>Bad Governance Zones</strong>.
          7 complaints exceed 60-day threshold. Commissioner notified.
        </p>
      </div>

      <div className="section-head">
        <h2>All Wards ({ALL_WARDS.length})</h2>
        <div className="filter-bar" style={{ padding: 0 }}>
          {["All", "Flagged", "Resolved"].map((f) => (
            <button
              key={f}
              className={`filter-chip ${wardFilter === f ? "active" : ""}`}
              onClick={() => setWardFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {ALL_WARDS.filter(
        (w) =>
          wardFilter === "All" ||
          (wardFilter === "Flagged" && w.flagged) ||
          (wardFilter === "Resolved" && !w.flagged)
      ).map((w) => (
        <div
          key={w.wardNo}
          className={`ward-admin-card ${w.flagged ? "flagged" : ""}`}
          onClick={() => setScreen("ward")}
        >
          <div className="ward-row">
            <div>
              <div className="ward-name">
                Ward {w.wardNo} — {w.name}
              </div>
              <div
                style={{ fontSize: 11, color: "var(--grey-5)", fontWeight: 500, marginTop: 2 }}
              >
                👤 {w.officer}
              </div>
            </div>
            {w.flagged ? (
              <div className="bad-gov-badge">⚠️ Bad Zone</div>
            ) : (
              <div
                style={{
                  background: "var(--green-l)",
                  color: "var(--green)",
                  fontSize: 9,
                  fontWeight: 900,
                  padding: "3px 8px",
                  borderRadius: 20,
                  letterSpacing: 0.5,
                  textTransform: "uppercase",
                }}
              >
                ✓ On Track
              </div>
            )}
          </div>
          <div className="progress-bar-wrap">
            <div
              className="progress-bar-fill"
              style={{ width: `${w.responseRate}%` }}
            />
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 4,
              fontSize: 10,
              color: "var(--grey-5)",
              fontWeight: 700,
            }}
          >
            <span>Response Rate</span>
            <span>{w.responseRate}%</span>
          </div>
          <div className="ward-mini-stats" style={{ marginTop: 8 }}>
            <div className="mini-stat">
              Total: <span>{w.totalComplaints}</span>
            </div>
            <div className="mini-stat">
              Resolved: <span style={{ color: "var(--green)" }}>{w.resolved}</span>
            </div>
            <div className="mini-stat">
              Pending: <span style={{ color: "var(--amber)" }}>{w.pending}</span>
            </div>
            <div className="mini-stat">
              Escalated:{" "}
              <span style={{ color: "var(--red)" }}>{w.escalated}</span>
            </div>
          </div>
        </div>
      ))}

      <div className="section-head">
        <h2>Recent Complaints</h2>
      </div>
      {complaints.slice(0, 3).map((c) => (
        <ComplaintCard
          key={c.id}
          c={c}
          onOpen={(complaint) => {
            setSelectedComplaint(complaint);
            setScreen("complaint");
          }}
          onSupport={() => {}}
        />
      ))}
    </div>
  );
}

function CommunityFeed() {
  const typeClass: Record<string, string> = {
    event: "event-badge",
    notice: "notice-badge",
    announcement: "announcement-badge",
  };
  const typeLabel: Record<string, string> = {
    event: "🎉 Event",
    notice: "🔴 Notice",
    announcement: "📢 Announcement",
  };

  return (
    <div className="screen-content">
      <div className="topbar">
        <div className="topbar-logo">
          📢 <span>Ward Feed</span>
        </div>
        <div className="topbar-ward-pill">Ward 14</div>
        <div className="topbar-avatar">R</div>
      </div>

      <div
        style={{
          background: "var(--brown-l)",
          margin: "14px 16px 0",
          borderRadius: "var(--radius-md)",
          padding: "14px 16px",
          display: "flex",
          alignItems: "center",
          gap: 12,
          cursor: "pointer",
        }}
      >
        <span style={{ fontSize: 28 }}>✏️</span>
        <div>
          <div style={{ fontWeight: 800, fontSize: 13, color: "var(--brown)" }}>
            Create a Community Post
          </div>
          <div
            style={{
              fontSize: 11,
              color: "var(--grey-5)",
              fontWeight: 500,
              marginTop: 2,
            }}
          >
            Share an event, notice, or announcement with your ward
          </div>
        </div>
      </div>

      <div className="section-head">
        <h2>Latest Posts</h2>
      </div>

      {COMMUNITY_POSTS.map((post) => (
        <div key={post.id} className="community-post-card">
          <span className={`post-type-badge ${typeClass[post.type]}`}>
            {typeLabel[post.type]}
          </span>
          <div className="post-title">{post.title}</div>
          <div className="post-body">{post.body}</div>
          <div className="post-footer">
            <div className="post-author">
              🏛️ {post.author}
            </div>
            <div
              style={{
                fontSize: 11,
                color: "var(--grey-5)",
                fontWeight: 600,
              }}
            >
              {timeAgo(post.timestamp)}
            </div>
          </div>
        </div>
      ))}

      <div className="section-divider" />

      <div className="empty-state" style={{ paddingTop: 28 }}>
        <div className="icon">📬</div>
        <h3>Be the first to post</h3>
        <p>Share useful information with your ward community.</p>
      </div>
    </div>
  );
}

function WardProfilePage() {
  const pct = Math.round(
    (WARD_STATS.resolved / WARD_STATS.totalComplaints) * 100
  );

  return (
    <div className="screen-content">
      <div className="ward-profile-hero">
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.06,
            backgroundImage:
              "radial-gradient(circle, #fff 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />
        <div className="ward-profile-badge">📍 Ward 14</div>
        <div className="ward-profile-name">Gopalapatnam</div>
        <div
          style={{
            fontSize: 13,
            opacity: 0.8,
            fontWeight: 500,
            marginBottom: 16,
          }}
        >
          GVMC Visakhapatnam, Andhra Pradesh
        </div>
        <div
          style={{
            background: "rgba(255,255,255,0.15)",
            borderRadius: "var(--radius-md)",
            padding: 14,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 6,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <span>Resolution Rate</span>
            <span>{pct}%</span>
          </div>
          <div
            style={{
              background: "rgba(255,255,255,0.2)",
              borderRadius: 10,
              height: 8,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: "100%",
                background: "#69F0AE",
                borderRadius: 10,
              }}
            />
          </div>
        </div>
      </div>

      <div style={{ marginTop: 14 }} />

      <div className="info-card">
        <h3>📊 Ward Statistics</h3>
        {[
          ["Total Complaints", WARD_STATS.totalComplaints],
          ["Resolved", WARD_STATS.resolved],
          ["Pending", WARD_STATS.pending],
          ["Escalated (60+ days)", WARD_STATS.escalated],
          ["Active Citizens", "1,240"],
          ["Avg Response Time", "4.2 days"],
        ].map(([key, val]) => (
          <div key={String(key)} className="info-row">
            <span className="info-key">{key}</span>
            <span className="info-val">{val}</span>
          </div>
        ))}
      </div>

      <div className="info-card">
        <h3>👤 Ward Officer</h3>
        <div
          style={{ display: "flex", alignItems: "center", gap: 14 }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              background: "var(--brown)",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            K
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15 }}>
              Sri. K. Venkata Rao
            </div>
            <div style={{ fontSize: 12, color: "var(--grey-5)", fontWeight: 500, marginTop: 2 }}>
              Ward Councillor · Ward 14
            </div>
            <div style={{ fontSize: 12, color: "var(--orange)", fontWeight: 700, marginTop: 2 }}>
              📞 Contact Office
            </div>
          </div>
        </div>
      </div>

      <div className="info-card">
        <h3>👤 My Profile</h3>
        {[
          ["Name", "Ravi Kumar"],
          ["Mobile", "+91 98765 43210"],
          ["Ward", "14 — Gopalapatnam"],
          ["Complaints Filed", "3"],
          ["Issues Supported", "12"],
          ["Member Since", "July 2024"],
        ].map(([key, val]) => (
          <div key={String(key)} className="info-row">
            <span className="info-key">{key}</span>
            <span className="info-val">{val}</span>
          </div>
        ))}
        <div className="divider" />
        <button
          className="btn-secondary"
          style={{ fontSize: 13, padding: "10px" }}
        >
          🔓 Logout
        </button>
      </div>

      <div style={{ height: 16 }} />
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────

export default function WardSeva() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [loggedIn, setLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [complaints, setComplaints] = useState<Complaint[]>(COMPLAINTS);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }

  function handleSupport(id: string) {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              supported: !c.supported,
              supports: c.supported ? c.supports - 1 : c.supports + 1,
            }
          : c
      )
    );
    showToast("👍 Support recorded!");
  }

  function handleReport() {
    showToast("✅ Complaint submitted to Ward 14!");
  }

  // When navigating to admin from landing
  useEffect(() => {
    if (screen === "admin" && !loggedIn) {
      setIsAdmin(true);
      setLoggedIn(true);
    }
  }, [screen, loggedIn]);

  return (
    <>
      <style>{STYLES}</style>
      <div className="app-shell">
        {screen === "landing" && (
          <LandingScreen
            setScreen={(s) => {
              if (s === "admin") {
                setIsAdmin(true);
                setLoggedIn(true);
              }
              setScreen(s);
            }}
          />
        )}
        {screen === "login" && (
          <LoginScreen setScreen={setScreen} setLoggedIn={setLoggedIn} />
        )}
        {screen === "home" && (
          <HomeScreen
            complaints={complaints}
            setScreen={setScreen}
            setSelectedComplaint={setSelectedComplaint}
            onSupport={handleSupport}
          />
        )}
        {screen === "report" && (
          <ReportScreen setScreen={setScreen} onSubmit={handleReport} />
        )}
        {screen === "ward" && (
          <WardDashboard
            complaints={complaints}
            setScreen={setScreen}
            setSelectedComplaint={setSelectedComplaint}
            onSupport={handleSupport}
          />
        )}
        {screen === "complaint" && selectedComplaint && (
          <ComplaintDetail
            complaint={selectedComplaint}
            setScreen={setScreen}
            onSupport={handleSupport}
            isAdmin={isAdmin}
          />
        )}
        {screen === "admin" && (
          <>
            <div className="topbar">
              <div className="topbar-logo">
                🏛️ <span>Admin Panel</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <div
                  className="topbar-ward-pill"
                  style={{ background: "#212121", color: "#fff" }}
                >
                  GVMC
                </div>
              </div>
            </div>
            <AdminPanel
              complaints={complaints}
              setScreen={setScreen}
              setSelectedComplaint={setSelectedComplaint}
            />
          </>
        )}
        {screen === "community" && <CommunityFeed />}
        {screen === "wardprofile" && <WardProfilePage />}

        {loggedIn && (
          <BottomNav
            screen={screen}
            setScreen={setScreen}
            isAdmin={isAdmin}
          />
        )}
        {toast && <div className="toast">{toast}</div>}
      </div>
    </>
  );
}
