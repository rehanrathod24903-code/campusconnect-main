export interface UpcomingEventItem {
  id: string;
  title: string;
  category: "Workshop" | "Cultural" | "Seminar" | "Sports" | "Academic";
  categoryColor: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  department: string;
  image: string;
  targetUrl: string;
}

export interface AnnouncementItem {
  id: string;
  date: string;
  title: string;
  category: string;
  targetUrl: string;
}

export interface DepartmentItem {
  id: string;
  name: string;
  image: string;
  categoryParam: string;
}

export interface LatestProgramItem {
  id: string;
  title: string;
  category: "Lecture" | "Sports" | "Exhibition" | "Workshop";
  categoryColor: string;
  description: string;
  date: string;
  venue: string;
  image: string;
  targetUrl: string;
}

export interface QuickLinkItem {
  id: string;
  title: string;
  iconName: string;
  actionType: "dialog" | "route" | "external";
  target: string;
}

export const UPCOMING_EVENTS: UpcomingEventItem[] = [
  {
    id: "e6",
    title: "Web Development Workshop",
    category: "Workshop",
    categoryColor: "bg-blue-600 text-white",
    description: "Hands-on session on modern web development with industry practices.",
    date: "Nov 12, 2026",
    time: "10:00 AM - 4:00 PM",
    venue: "Computer Lab, ITM SLS",
    department: "Computer Science Department",
    image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80",
    targetUrl: "/event/e6",
  },
  {
    id: "e7",
    title: "Rang - Annual Cultural Fest",
    category: "Cultural",
    categoryColor: "bg-amber-600 text-white",
    description: "Music, dance, art and more. Celebrate talent and creativity with us.",
    date: "Nov 20, 2026",
    time: "5:00 PM - 10:00 PM",
    venue: "Main Auditorium",
    department: "Student Council",
    image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80",
    targetUrl: "/event/e7",
  },
  {
    id: "e3",
    title: "Career Opportunities in AI",
    category: "Seminar",
    categoryColor: "bg-emerald-600 text-white",
    description: "Expert talk on career paths, skills and future scope in artificial intelligence.",
    date: "Nov 25, 2026",
    time: "2:00 PM - 4:00 PM",
    venue: "Seminar Hall 1",
    department: "Training & Placement Cell",
    image: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80",
    targetUrl: "/event/e3",
  },
];

export const ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: "ann-1",
    date: "Oct 10, 2026",
    title: "Registrations open for Annual Cultural Fest",
    category: "Cultural",
    targetUrl: "/event/e7",
  },
  {
    id: "ann-2",
    date: "Oct 08, 2026",
    title: "New seminar series by Computer Science Department",
    category: "Academic",
    targetUrl: "/events?category=Academic",
  },
  {
    id: "ann-3",
    date: "Oct 05, 2026",
    title: "Campus maintenance notice (Block A)",
    category: "Facility",
    targetUrl: "/campus-map",
  },
  {
    id: "ann-4",
    date: "Oct 01, 2026",
    title: "Student project exhibition scheduled for next month",
    category: "Academic",
    targetUrl: "/events",
  },
];

export const DEPARTMENTS: DepartmentItem[] = [
  {
    id: "dept-cs",
    name: "Computer Science",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80",
    categoryParam: "Workshop",
  },
  {
    id: "dept-mgmt",
    name: "Management",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80",
    categoryParam: "Academic",
  },
  {
    id: "dept-sci",
    name: "Science",
    image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80",
    categoryParam: "Academic",
  },
  {
    id: "dept-comm",
    name: "Commerce",
    image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=600&q=80",
    categoryParam: "Academic",
  },
  {
    id: "dept-arts",
    name: "Arts",
    image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=600&q=80",
    categoryParam: "Social",
  },
  {
    id: "dept-sports",
    name: "Sports",
    image: "https://images.unsplash.com/photo-1531415074868-036b1c57e329?auto=format&fit=crop&w=600&q=80",
    categoryParam: "Sports",
  },
];

export const LATEST_PROGRAMS: LatestProgramItem[] = [
  {
    id: "prog-1",
    title: "Emerging Technologies in 2026",
    category: "Lecture",
    categoryColor: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300 border border-sky-300 dark:border-sky-800",
    description: "A special lecture by industry experts on emerging technologies.",
    date: "Nov 28, 2026",
    venue: "Seminar Hall 2",
    image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=400&q=80",
    targetUrl: "/event/e3",
  },
  {
    id: "prog-2",
    title: "Inter-Department Cricket Tournament",
    category: "Sports",
    categoryColor: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800",
    description: "Annual inter-department cricket tournament. Open to all students.",
    date: "Dec 02, 2026",
    venue: "University Ground",
    image: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=400&q=80",
    targetUrl: "/event/e10",
  },
  {
    id: "prog-3",
    title: "Student Innovation Expo",
    category: "Exhibition",
    categoryColor: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800",
    description: "Showcase of student projects, research and innovative ideas.",
    date: "Dec 10, 2026",
    venue: "Exhibition Hall",
    image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=400&q=80",
    targetUrl: "/event/e8",
  },
];

export const QUICK_LINKS: QuickLinkItem[] = [
  {
    id: "ql-guide",
    title: "Event Registration Guide",
    iconName: "Ticket",
    actionType: "dialog",
    target: "registration-guide",
  },
  {
    id: "ql-facilities",
    title: "Campus Facilities",
    iconName: "Building2",
    actionType: "route",
    target: "/campus-map",
  },
  {
    id: "ql-exam",
    title: "Examination Schedule",
    iconName: "FileSpreadsheet",
    actionType: "dialog",
    target: "exam-schedule",
  },
  {
    id: "ql-clubs",
    title: "Student Clubs",
    iconName: "Users",
    actionType: "route",
    target: "/events?category=Social",
  },
  {
    id: "ql-support",
    title: "Support & Help",
    iconName: "HelpCircle",
    actionType: "dialog",
    target: "support-help",
  },
];
