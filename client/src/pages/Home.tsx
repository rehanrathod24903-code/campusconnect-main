import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import {
  Calendar,
  CalendarDays,
  Clock,
  MapPin,
  Users,
  Search,
  Building2,
  ArrowRight,
  ChevronRight,
  BookOpen,
  FileSpreadsheet,
  HelpCircle,
  Ticket,
  GraduationCap,
  Sparkles,
  Layers,
  AlertCircle,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  UPCOMING_EVENTS,
  ANNOUNCEMENTS,
  DEPARTMENTS,
  LATEST_PROGRAMS,
  QUICK_LINKS,
  UpcomingEventItem,
  LatestProgramItem,
} from "@/lib/homepageData";
import { useGetEvents } from "@/lib/api";

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilterQuery, setActiveFilterQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);

  // Dialog states for Quick Links & Announcements
  const [activeDialog, setActiveDialog] = useState<string | null>(null);

  // Optional real events from backend
  const { data: dbEventsData, isLoading } = useGetEvents("approved");
  const dbEvents = Array.isArray(dbEventsData) ? dbEventsData : [];

  // Handle hero search submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    setActiveFilterQuery(query);
    setSelectedDepartment(null);
    if (query) {
      const target = document.getElementById("upcoming-events");
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setActiveFilterQuery("");
    setSelectedDepartment(null);
  };

  // Filter Upcoming Events based on search query or selected department
  const filteredUpcomingEvents = useMemo(() => {
    let list = UPCOMING_EVENTS;

    if (selectedDepartment) {
      list = list.filter(
        (e) =>
          e.department.toLowerCase().includes(selectedDepartment.toLowerCase()) ||
          e.title.toLowerCase().includes(selectedDepartment.toLowerCase())
      );
    }

    if (activeFilterQuery) {
      const q = activeFilterQuery.toLowerCase();
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.department.toLowerCase().includes(q) ||
          e.venue.toLowerCase().includes(q)
      );
    }

    return list;
  }, [activeFilterQuery, selectedDepartment]);

  // Filter Latest Programs based on search query
  const filteredLatestPrograms = useMemo(() => {
    if (!activeFilterQuery) return LATEST_PROGRAMS;
    const q = activeFilterQuery.toLowerCase();
    return LATEST_PROGRAMS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.venue.toLowerCase().includes(q)
    );
  }, [activeFilterQuery]);

  const handleQuickLinkClick = (link: (typeof QUICK_LINKS)[0]) => {
    if (link.actionType === "dialog") {
      setActiveDialog(link.target);
    } else if (link.actionType === "route") {
      setLocation(link.target);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      {/* =========================================================================
          3. HERO SECTION
          Full-width hero section with realistic university campus background image
          ========================================================================= */}
      <section className="relative w-full bg-slate-900 text-white overflow-hidden border-b border-slate-800">
        {/* Background Image with dark academic overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1920&q=80"
            alt="ITM SLS Baroda University Campus Architecture"
            className="w-full h-full object-cover object-center filter brightness-[0.45] contrast-105"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-900/40" />
        </div>

        <div className="relative z-10 container mx-auto px-4 sm:px-6 py-20 md:py-28 max-w-5xl">
          {/* Header kicker */}
          <div className="text-center space-y-4 mb-8">
            <span className="inline-block text-xs font-semibold tracking-widest uppercase text-blue-300 bg-blue-950/70 border border-blue-500/30 px-3.5 py-1 rounded-xs">
              ITM SLS BARODA UNIVERSITY
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-heading font-bold text-white tracking-tight leading-tight">
              Events. Learning. Campus Life.
            </h1>
            <p className="text-base sm:text-lg text-slate-200 max-w-2xl mx-auto font-normal leading-relaxed">
              Find and join seminars, workshops, cultural events, competitions and department programs, all in one place.
            </p>
          </div>

          {/* Search bar container */}
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-3xl mx-auto mb-10"
            role="search"
            aria-label="Campus event search"
          >
            <div className="flex flex-col sm:flex-row items-stretch bg-white dark:bg-slate-900 rounded-md p-1.5 shadow-xl border border-slate-300 dark:border-slate-700 gap-2">
              <div className="relative flex-1 flex items-center">
                <Search className="absolute left-3.5 h-5 w-5 text-slate-400" />
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search events, departments, or keywords..."
                  className="pl-11 pr-4 h-12 text-sm md:text-base border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-slate-900 dark:text-white placeholder:text-slate-400 bg-transparent shadow-none"
                  aria-label="Search events, departments, or keywords"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="p-1 mr-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label="Clear search input"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <Button
                type="submit"
                className="h-12 px-8 text-sm font-semibold rounded-md bg-blue-600 hover:bg-blue-700 text-white shrink-0 shadow-xs"
              >
                Search
              </Button>
            </div>
          </form>

          {/* Three Compact Navigation Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
            {/* Card 1: Explore Events */}
            <a
              href="#upcoming-events"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("upcoming-events")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="flex items-center gap-3.5 p-3.5 rounded-md bg-white/95 dark:bg-slate-900/90 text-slate-900 dark:text-white border border-slate-200/40 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 transition-colors shadow-xs group"
            >
              <div className="h-10 w-10 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-900">
                <Calendar className="h-5 w-5" />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-sm font-semibold group-hover:text-blue-600 transition-colors">
                  Explore Events
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Discover what's happening
                </span>
              </div>
            </a>

            {/* Card 2: Browse by Department */}
            <Link
              href="/events"
              className="flex items-center gap-3.5 p-3.5 rounded-md bg-white/95 dark:bg-slate-900/90 text-slate-900 dark:text-white border border-slate-200/40 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 transition-colors shadow-xs group"
            >
              <div className="h-10 w-10 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-900">
                <Building2 className="h-5 w-5" />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-sm font-semibold group-hover:text-blue-600 transition-colors">
                  Browse by Department
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Find events by department
                </span>
              </div>
            </Link>

            {/* Card 3: Campus Map */}
            <Link
              href="/campus-map"
              className="flex items-center gap-3.5 p-3.5 rounded-md bg-white/95 dark:bg-slate-900/90 text-slate-900 dark:text-white border border-slate-200/40 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 transition-colors shadow-xs group"
            >
              <div className="h-10 w-10 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-900">
                <MapPin className="h-5 w-5" />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-sm font-semibold group-hover:text-blue-600 transition-colors">
                  Campus Map
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Locate venues easily
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Search Filter Active Banner (when user searches) */}
      {(activeFilterQuery || selectedDepartment) && (
        <div className="bg-blue-50 dark:bg-blue-950/50 border-b border-blue-200 dark:border-blue-900 py-3">
          <div className="container mx-auto px-4 sm:px-6 flex items-center justify-between text-xs sm:text-sm text-blue-900 dark:text-blue-200">
            <div className="flex items-center gap-2">
              <span className="font-semibold">Active Filter:</span>
              {activeFilterQuery && (
                <span className="bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-blue-300 dark:border-blue-800">
                  Keywords: "{activeFilterQuery}"
                </span>
              )}
              {selectedDepartment && (
                <span className="bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-blue-300 dark:border-blue-800">
                  Department: {selectedDepartment}
                </span>
              )}
            </div>
            <button
              onClick={handleClearSearch}
              className="flex items-center gap-1 font-semibold hover:underline text-blue-700 dark:text-blue-300"
            >
              <X className="h-3.5 w-3.5" /> Clear Filter
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
          4. UPCOMING EVENTS
          Section title: Upcoming Events with View All Events link & 3 cards + Announcements panel
          ========================================================================= */}
      <section id="upcoming-events" className="py-14 container mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-8 pb-3 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-slate-900 dark:text-white">
            Upcoming Events
          </h2>
          <Link
            href="/events"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 group"
          >
            View All Events
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Layout: Events on left (cols 1-3), Announcements on right (col 4) on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Three Event Cards Grid */}
          <div className="lg:col-span-3">
            {filteredUpcomingEvents.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 p-8 space-y-3">
                <AlertCircle className="h-10 w-10 text-slate-400 mx-auto" />
                <h3 className="text-base font-semibold">No events matching your filter</h3>
                <p className="text-xs text-muted-foreground">
                  Try adjusting your search terms or browse all events in the directory.
                </p>
                <Button variant="outline" size="sm" onClick={handleClearSearch} className="mt-2">
                  Reset Search Filter
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {filteredUpcomingEvents.map((event: UpcomingEventItem) => (
                  <Card
                    key={event.id}
                    className="flex flex-col h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden shadow-xs hover:border-slate-400 dark:hover:border-slate-600 transition-colors"
                  >
                    {/* Event Image & Category Label */}
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <img
                        src={event.image}
                        alt={event.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <span
                        className={`absolute bottom-2.5 left-2.5 text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-xs shadow-xs ${event.categoryColor}`}
                      >
                        {event.category}
                      </span>
                    </div>

                    {/* Card Content */}
                    <CardContent className="p-4 flex flex-col flex-1 space-y-3.5">
                      <div>
                        <h3 className="font-heading font-bold text-base leading-snug text-slate-900 dark:text-white line-clamp-2">
                          {event.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                          {event.description}
                        </p>
                      </div>

                      {/* Event Details metadata list */}
                      <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-auto">
                        <div className="flex items-center gap-2">
                          <CalendarDays className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                          <span className="font-medium">
                            {event.date} · {event.time}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">{event.venue}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">{event.department}</span>
                        </div>
                      </div>

                      {/* Action Button: Rectangular with small corner radius */}
                      <div className="pt-2">
                        <Link href={event.targetUrl} className="block w-full">
                          <Button
                            variant="outline"
                            className="w-full h-9 rounded-md text-xs font-semibold border-slate-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-700 hover:border-blue-300 transition-colors"
                          >
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Announcements Panel (Right on desktop, stacked below on mobile) */}
          <div className="lg:col-span-1">
            <Card className="h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md shadow-xs flex flex-col">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-heading font-bold text-base text-slate-900 dark:text-white">
                  Announcements
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveDialog("all-announcements")}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  View All
                </button>
              </div>

              <div className="p-4 divide-y divide-slate-100 dark:divide-slate-800/80 flex-1 flex flex-col justify-between">
                {ANNOUNCEMENTS.map((ann) => (
                  <Link
                    key={ann.id}
                    href={ann.targetUrl}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3 group hover:text-blue-600 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                        <Calendar className="h-3 w-3 text-slate-400" />
                        <span>{ann.date}</span>
                      </div>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 line-clamp-2 leading-snug">
                        {ann.title}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-blue-600 shrink-0 mt-2 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* =========================================================================
          5. BROWSE BY DEPARTMENT
          Section title: Browse by Department with 6 image cards:
          Computer Science, Management, Science, Commerce, Arts, Sports
          ========================================================================= */}
      <section id="departments" className="py-14 bg-white dark:bg-slate-900/60 border-y border-slate-200 dark:border-slate-800">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-8 pb-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-slate-900 dark:text-white">
              Browse by Department
            </h2>
            <Link
              href="/events"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 group"
            >
              View All Departments
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {DEPARTMENTS.map((dept) => {
              const isSelected = selectedDepartment === dept.name;
              return (
                <button
                  key={dept.id}
                  onClick={() => {
                    if (isSelected) {
                      setSelectedDepartment(null);
                    } else {
                      setSelectedDepartment(dept.name);
                      document.getElementById("upcoming-events")?.scrollIntoView({ behavior: "smooth" });
                    }
                  }}
                  className={`group text-left flex flex-col bg-slate-50 dark:bg-slate-900 rounded-md overflow-hidden border transition-all ${
                    isSelected
                      ? "border-blue-600 ring-2 ring-blue-500/20 shadow-md"
                      : "border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 shadow-xs"
                  }`}
                  aria-label={`Filter events by ${dept.name} department`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img
                      src={dept.image}
                      alt={`${dept.name} Department activities`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-3 text-center">
                    <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors block truncate">
                      {dept.name}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          6. LATEST EVENTS & PROGRAMS
          Horizontal compact event rows on left + Quick Links panel on right
          ========================================================================= */}
      <section className="py-14 container mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Latest Events & Programs (3 columns on desktop) */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-2xl sm:text-3xl font-heading font-bold text-slate-900 dark:text-white">
                Latest Events &amp; Programs
              </h2>
              <Link
                href="/events"
                className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 group"
              >
                View All
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {filteredLatestPrograms.map((item: LatestProgramItem) => (
                <Link
                  key={item.id}
                  href={item.targetUrl}
                  className="block group"
                >
                  <div className="p-3 sm:p-4 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 transition-colors shadow-xs flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 sm:gap-4 flex-1 min-w-0">
                      {/* Compact Thumbnail */}
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-16 w-24 sm:h-18 sm:w-28 object-cover rounded-md shrink-0 bg-slate-100"
                        loading="lazy"
                      />
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-xs ${item.categoryColor}`}>
                            {item.category}
                          </span>
                        </div>
                        <h3 className="font-heading font-bold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors truncate">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 hidden sm:block">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    {/* Metadata & Right Arrow */}
                    <div className="flex items-center gap-4 sm:gap-6 shrink-0 text-right">
                      <div className="hidden md:flex flex-col text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
                        <div className="flex items-center gap-1.5 justify-end">
                          <Calendar className="h-3 w-3 text-slate-400" />
                          <span>{item.date}</span>
                        </div>
                        <div className="flex items-center gap-1.5 justify-end">
                          <MapPin className="h-3 w-3 text-slate-400" />
                          <span className="truncate max-w-[140px]">{item.venue}</span>
                        </div>
                      </div>
                      <div className="h-8 w-8 rounded-md bg-slate-50 dark:bg-slate-800 group-hover:bg-blue-50 dark:group-hover:bg-blue-950 flex items-center justify-center text-slate-400 group-hover:text-blue-600 transition-colors">
                        <ChevronRight className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Quick Links Panel (1 column on desktop) */}
          <div className="lg:col-span-1">
            <Card className="h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md shadow-xs">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="font-heading font-bold text-base text-slate-900 dark:text-white">
                  Quick Links
                </h3>
              </div>

              <div className="p-3 divide-y divide-slate-100 dark:divide-slate-800/80">
                {QUICK_LINKS.map((link) => {
                  return (
                    <button
                      key={link.id}
                      type="button"
                      onClick={() => handleQuickLinkClick(link)}
                      className="w-full py-3 px-2 flex items-center justify-between text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-md transition-colors group"
                    >
                      <div className="flex items-center gap-2.5">
                        {link.iconName === "Ticket" && <Ticket className="h-4 w-4 text-blue-600 shrink-0" />}
                        {link.iconName === "Building2" && <Building2 className="h-4 w-4 text-blue-600 shrink-0" />}
                        {link.iconName === "FileSpreadsheet" && <FileSpreadsheet className="h-4 w-4 text-blue-600 shrink-0" />}
                        {link.iconName === "Users" && <Users className="h-4 w-4 text-blue-600 shrink-0" />}
                        {link.iconName === "HelpCircle" && <HelpCircle className="h-4 w-4 text-blue-600 shrink-0" />}
                        <span>{link.title}</span>
                      </div>
                      <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-blue-600 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* =========================================================================
          DIALOGS FOR FUNCTIONAL QUICK LINKS & ANNOUNCEMENTS
          Ensures zero dead buttons or non-functional links on the homepage
          ========================================================================= */}

      {/* Dialog 1: Event Registration Guide */}
      <Dialog
        open={activeDialog === "registration-guide"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading font-bold text-lg flex items-center gap-2">
              <Ticket className="h-5 w-5 text-blue-600" />
              Event Registration Guide
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Step-by-step instructions for ITM SLS Baroda University students
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3.5 text-xs text-slate-700 dark:text-slate-300 py-2">
            <div className="flex gap-3">
              <span className="h-6 w-6 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-xs">
                1
              </span>
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">Log in with University Email</p>
                <p className="text-muted-foreground mt-0.5">Use your official university credentials (e.g. name@university.edu) to access student seat reservations.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="h-6 w-6 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-xs">
                2
              </span>
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">Browse and Reserve Seat</p>
                <p className="text-muted-foreground mt-0.5">Select your event and click "RSVP". If capacity is reached, you will be automatically placed on the waitlist.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="h-6 w-6 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-xs">
                3
              </span>
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">Present QR Pass at Check-in</p>
                <p className="text-muted-foreground mt-0.5">Open your registration ticket in your Dashboard to present your personalized check-in barcode at the venue entry.</p>
              </div>
            </div>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <Button size="sm" onClick={() => setActiveDialog(null)}>
              Close Guide
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog 2: Examination Schedule Notice */}
      <Dialog
        open={activeDialog === "exam-schedule"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading font-bold text-lg flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-blue-600" />
              University Examination Notice
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Official semester timetable guidelines and hall ticket distribution
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300 py-2">
            <div className="p-3 rounded-md bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900">
              <p className="font-semibold text-blue-900 dark:text-blue-200">Winter Examination Session 2026</p>
              <p className="text-slate-600 dark:text-slate-400 mt-1">Mid-term assessments and departmental practicals conclude on November 10, 2026. Final semester examinations commence December 15, 2026.</p>
            </div>
            <p className="text-slate-600 dark:text-slate-400">
              All campus societies must ensure non-academic evening events do not conflict with study preparation week. Hall tickets will be issued by the Examination Department.
            </p>
          </div>
          <div className="pt-2 flex justify-end">
            <Button size="sm" onClick={() => setActiveDialog(null)}>
              Understood
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog 3: Support & Help Contact */}
      <Dialog
        open={activeDialog === "support-help"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading font-bold text-lg flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-blue-600" />
              Campus Support &amp; Event Helpdesk
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Assistance for student organizers and event participants
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300 py-2">
            <p>For technical assistance with event registrations or venue approvals, contact our team:</p>
            <div className="space-y-2 p-3 rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="flex justify-between">
                <span className="font-semibold">Event Coordinator:</span>
                <a href="mailto:events@itmsls.ac.in" className="text-blue-600 hover:underline">events@itmsls.ac.in</a>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Portal Technical Support:</span>
                <a href="mailto:support@itmsls.ac.in" className="text-blue-600 hover:underline">support@itmsls.ac.in</a>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Student Welfare Office:</span>
                <span>Block B, Room 102</span>
              </div>
            </div>
          </div>
          <div className="pt-2 flex justify-end">
            <Button size="sm" onClick={() => setActiveDialog(null)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog 4: All Announcements Modal */}
      <Dialog
        open={activeDialog === "all-announcements"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading font-bold text-lg flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-blue-600" />
              University Announcements &amp; Notices
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Official updates from university administration and event coordinators
            </DialogDescription>
          </DialogHeader>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[60vh] overflow-y-auto pr-1">
            {ANNOUNCEMENTS.map((ann) => (
              <div key={ann.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-medium">{ann.date}</span>
                  <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[10px] uppercase font-semibold">
                    {ann.category}
                  </span>
                </div>
                <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                  {ann.title}
                </h4>
                <Link
                  href={ann.targetUrl}
                  onClick={() => setActiveDialog(null)}
                  className="text-xs text-blue-600 hover:underline inline-flex items-center gap-1 mt-1"
                >
                  View Details <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
          <div className="pt-2 flex justify-end">
            <Button size="sm" onClick={() => setActiveDialog(null)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
