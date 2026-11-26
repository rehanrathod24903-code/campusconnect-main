import { useState, useMemo, useEffect } from "react";
import { Link, useLocation } from "wouter";
import {
  Search,
  Calendar,
  CalendarDays,
  Clock,
  MapPin,
  Users,
  Filter,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
  AlertCircle,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  ALL_EVENTS,
  CATEGORY_OPTIONS,
  SIDEBAR_CATEGORIES,
  SIDEBAR_DEPARTMENTS,
  SIDEBAR_LOCATIONS,
  UniversityEvent,
  getCategoryBadgeClass,
} from "@/lib/eventsData";

const ITEMS_PER_PAGE = 9;

export default function Events() {
  const [, setLocation] = useLocation();

  // Search state
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  // Horizontal category tab state
  const [selectedCategoryTab, setSelectedCategoryTab] = useState<string>("All Events");

  // Sidebar filters state
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);

  // Mobile filter drawer open state
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sorting state
  const [sortBy, setSortBy] = useState<"upcoming" | "latest" | "title">("upcoming");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);

  // Read initial query params from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("category");
    const q = params.get("search") || params.get("q");

    if (cat) {
      if (CATEGORY_OPTIONS.includes(cat as any)) {
        setSelectedCategoryTab(cat);
        setSelectedCategories([cat]);
      }
    }
    if (q) {
      setSearchInput(q);
      setAppliedSearch(q);
    }
  }, []);

  // Compute actual counts from ALL_EVENTS dataset for sidebar
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    SIDEBAR_CATEGORIES.forEach((cat) => {
      counts[cat] = ALL_EVENTS.filter((e) => e.category === cat).length;
    });
    return counts;
  }, []);

  const departmentCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    SIDEBAR_DEPARTMENTS.forEach((dept) => {
      counts[dept] = ALL_EVENTS.filter((e) => e.department === dept).length;
    });
    return counts;
  }, []);

  const locationCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    SIDEBAR_LOCATIONS.forEach((loc) => {
      counts[loc] = ALL_EVENTS.filter((e) => e.location === loc).length;
    });
    return counts;
  }, []);

  // Handle Horizontal Category Tab Click
  const handleCategoryTabClick = (category: string) => {
    setSelectedCategoryTab(category);
    if (category === "All Events") {
      setSelectedCategories([]);
    } else {
      setSelectedCategories([category]);
    }
    setCurrentPage(1);
  };

  // Toggle Category Checkbox in Sidebar
  const handleCategoryCheckboxToggle = (cat: string) => {
    setSelectedCategories((prev) => {
      let updated: string[];
      if (prev.includes(cat)) {
        updated = prev.filter((c) => c !== cat);
      } else {
        updated = [...prev, cat];
      }

      if (updated.length === 1) {
        setSelectedCategoryTab(updated[0]);
      } else if (updated.length === 0) {
        setSelectedCategoryTab("All Events");
      } else {
        setSelectedCategoryTab("Multiple");
      }

      return updated;
    });
    setCurrentPage(1);
  };

  // Toggle Department Checkbox
  const handleDepartmentCheckboxToggle = (dept: string) => {
    setSelectedDepartments((prev) =>
      prev.includes(dept) ? prev.filter((d) => d !== dept) : [...prev, dept]
    );
    setCurrentPage(1);
  };

  // Toggle Location Checkbox
  const handleLocationCheckboxToggle = (loc: string) => {
    setSelectedLocations((prev) =>
      prev.includes(loc) ? prev.filter((l) => l !== loc) : [...prev, loc]
    );
    setCurrentPage(1);
  };

  // Handle Search Submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedSearch(searchInput.trim());
    setCurrentPage(1);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setAppliedSearch("");
    setCurrentPage(1);
  };

  // Clear All Filters
  const handleClearAllFilters = () => {
    setSearchInput("");
    setAppliedSearch("");
    setSelectedCategoryTab("All Events");
    setSelectedCategories([]);
    setSelectedDepartments([]);
    setStartDate("");
    setEndDate("");
    setSelectedLocations([]);
    setCurrentPage(1);
    setMobileFilterOpen(false);
  };

  // Filtered & Sorted Events List
  const filteredEvents = useMemo(() => {
    let result = [...ALL_EVENTS];

    // Search query filter
    if (appliedSearch) {
      const q = appliedSearch.toLowerCase();
      result = result.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.department.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.venue.toLowerCase().includes(q) ||
          e.organizer.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (selectedCategories.length > 0) {
      result = result.filter((e) => selectedCategories.includes(e.category));
    }

    // Department filter
    if (selectedDepartments.length > 0) {
      result = result.filter((e) => selectedDepartments.includes(e.department));
    }

    // Location filter
    if (selectedLocations.length > 0) {
      result = result.filter((e) => selectedLocations.includes(e.location));
    }

    // Date range filter
    if (startDate) {
      result = result.filter((e) => e.date >= startDate);
    }
    if (endDate) {
      result = result.filter((e) => e.date <= endDate);
    }

    // Sorting
    if (sortBy === "upcoming") {
      result.sort((a, b) => a.date.localeCompare(b.date));
    } else if (sortBy === "latest") {
      result.sort((a, b) => b.date.localeCompare(a.date));
    } else if (sortBy === "title") {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
  }, [
    appliedSearch,
    selectedCategories,
    selectedDepartments,
    selectedLocations,
    startDate,
    endDate,
    sortBy,
  ]);

  // Pagination calculation
  const totalItems = filteredEvents.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE) || 1;
  const paginatedEvents = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredEvents.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredEvents, currentPage]);

  const startItemNumber = totalItems === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endItemNumber = Math.min(currentPage * ITEMS_PER_PAGE, totalItems);

  // Active filter count indicator
  const activeFiltersCount =
    (appliedSearch ? 1 : 0) +
    selectedCategories.length +
    selectedDepartments.length +
    selectedLocations.length +
    (startDate ? 1 : 0) +
    (endDate ? 1 : 0);

  // Render Sidebar Filter Form Component
  const renderSidebarFilterControls = () => (
    <div className="space-y-6 text-sm text-slate-800 dark:text-slate-200">
      {/* Category Section */}
      <div>
        <h3 className="font-heading font-bold text-sm text-slate-900 dark:text-white mb-3">
          Category
        </h3>
        <div className="space-y-2">
          {SIDEBAR_CATEGORIES.map((cat) => {
            const isChecked = selectedCategories.includes(cat);
            const count = categoryCounts[cat] || 0;
            return (
              <label
                key={cat}
                className="flex items-center justify-between text-xs cursor-pointer hover:text-blue-600 transition-colors select-none"
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleCategoryCheckboxToggle(cat)}
                    className="h-4 w-4 rounded-xs border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer"
                  />
                  <span>{cat}</span>
                </div>
                <span className="text-[11px] text-slate-400">({count})</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Department Section */}
      <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
        <h3 className="font-heading font-bold text-sm text-slate-900 dark:text-white mb-3">
          Department
        </h3>
        <div className="space-y-2">
          {SIDEBAR_DEPARTMENTS.map((dept) => {
            const isChecked = selectedDepartments.includes(dept);
            const count = departmentCounts[dept] || 0;
            return (
              <label
                key={dept}
                className="flex items-center justify-between text-xs cursor-pointer hover:text-blue-600 transition-colors select-none"
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleDepartmentCheckboxToggle(dept)}
                    className="h-4 w-4 rounded-xs border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer"
                  />
                  <span>{dept}</span>
                </div>
                <span className="text-[11px] text-slate-400">({count})</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Date Range Section */}
      <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
        <h3 className="font-heading font-bold text-sm text-slate-900 dark:text-white mb-3">
          Date Range
        </h3>
        <div className="space-y-2.5">
          <div className="relative">
            <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
            <Input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="From date"
              className="pl-9 h-9 text-xs rounded-md border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              aria-label="From date"
            />
          </div>
          <div className="relative">
            <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
            <Input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="To date"
              className="pl-9 h-9 text-xs rounded-md border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              aria-label="To date"
            />
          </div>
        </div>
      </div>

      {/* Location Section */}
      <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
        <h3 className="font-heading font-bold text-sm text-slate-900 dark:text-white mb-3">
          Location
        </h3>
        <div className="space-y-2">
          {SIDEBAR_LOCATIONS.map((loc) => {
            const isChecked = selectedLocations.includes(loc);
            const count = locationCounts[loc] || 0;
            return (
              <label
                key={loc}
                className="flex items-center justify-between text-xs cursor-pointer hover:text-blue-600 transition-colors select-none"
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleLocationCheckboxToggle(loc)}
                    className="h-4 w-4 rounded-xs border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer"
                  />
                  <span>{loc}</span>
                </div>
                <span className="text-[11px] text-slate-400">({count})</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Sidebar Action Buttons */}
      <div className="pt-2 space-y-2">
        <Button
          type="button"
          onClick={() => {
            setMobileFilterOpen(false);
          }}
          className="w-full h-10 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs"
        >
          Apply Filters
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleClearAllFilters}
          className="w-full h-10 rounded-md border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold"
        >
          Clear Filters
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      {/* =========================================================================
          3. EVENTS HERO SECTION
          Compact, full-width hero section with realistic campus background image,
          subtle dark overlay, and readable white text.
          ========================================================================= */}
      <section className="relative w-full bg-slate-900 text-white overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1920&q=80"
            alt="ITM SLS Baroda University Campus"
            className="w-full h-full object-cover object-center filter brightness-[0.38] contrast-105"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-slate-900/40" />
        </div>

        <div className="relative z-10 container mx-auto px-4 sm:px-6 py-14 md:py-20 max-w-5xl">
          <div className="text-left space-y-3 mb-8">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold text-white tracking-tight">
              Events
            </h1>
            <p className="text-sm sm:text-base text-slate-200 max-w-3xl leading-relaxed">
              Explore university events, seminars, workshops, cultural activities and department programs at ITM SLS Baroda University.
            </p>
          </div>

          {/* Search Field */}
          <form
            onSubmit={handleSearchSubmit}
            className="w-full"
            role="search"
            aria-label="Search events directory"
          >
            <div className="flex flex-col sm:flex-row items-stretch bg-white dark:bg-slate-900 rounded-md p-1.5 shadow-xl border border-slate-300 dark:border-slate-700 gap-2">
              <div className="relative flex-1 flex items-center">
                <Search className="absolute left-3.5 h-4 w-4 text-slate-400" />
                <Input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search events by title, department, or keyword..."
                  className="pl-10 pr-4 h-11 text-xs sm:text-sm border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-slate-900 dark:text-white placeholder:text-slate-400 bg-transparent shadow-none"
                  aria-label="Search events by title, department, or keyword"
                />
                {searchInput && (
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
                className="h-11 px-7 text-xs sm:text-sm font-semibold rounded-md bg-blue-600 hover:bg-blue-700 text-white shrink-0 shadow-xs"
              >
                Search
              </Button>
            </div>
          </form>
        </div>
      </section>

      {/* =========================================================================
          4. EVENT CATEGORY NAVIGATION (Horizontal Category Tabs)
          All Events, Academic, Workshop, Cultural, Seminar, Sports, Exhibition, Other
          ========================================================================= */}
      <section className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-3.5 sticky top-18 z-30 shadow-xs">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            {CATEGORY_OPTIONS.map((cat) => {
              const isActive = selectedCategoryTab === cat;
              return (
                <button
                  key={cat}
                  onClick={() => handleCategoryTabClick(cat)}
                  className={`px-4 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? "bg-blue-600 text-white font-semibold shadow-xs"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }`}
                  aria-pressed={isActive}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          5. MAIN EVENTS LAYOUT (Two-column layout on Desktop)
          Left: Sidebar Filters | Right: Event Grid & Controls
          ========================================================================= */}
      <div className="container mx-auto px-4 sm:px-6 py-8">
        {/* Mobile Filter Trigger Button */}
        <div className="lg:hidden mb-6 flex items-center justify-between">
          <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                className="h-10 text-xs font-semibold gap-2 border-slate-300 dark:border-slate-700 rounded-md"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filter Events {activeFiltersCount > 0 && `(${activeFiltersCount})`}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] overflow-y-auto p-6">
              <SheetHeader className="text-left mb-6">
                <SheetTitle className="font-heading font-bold text-base text-slate-900 dark:text-white">
                  Filter Events
                </SheetTitle>
              </SheetHeader>
              {renderSidebarFilterControls()}
            </SheetContent>
          </Sheet>

          {/* Mobile Sort Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Sort:</span>
            <Select value={sortBy} onValueChange={(val: any) => setSortBy(val)}>
              <SelectTrigger className="w-[150px] h-9 text-xs rounded-md border-slate-300 dark:border-slate-700">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="upcoming">Date (Upcoming)</SelectItem>
                <SelectItem value="latest">Date (Latest)</SelectItem>
                <SelectItem value="title">Event Name (A to Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* =========================================================================
              LEFT SIDEBAR: EVENT FILTERS (Desktop)
              ========================================================================= */}
          <aside className="hidden lg:block lg:col-span-1">
            <Card className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md shadow-xs p-5 sticky top-36">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
                <h2 className="font-heading font-bold text-base text-slate-900 dark:text-white">
                  Filter Events
                </h2>
                {activeFiltersCount > 0 && (
                  <button
                    onClick={handleClearAllFilters}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>
              {renderSidebarFilterControls()}
            </Card>
          </aside>

          {/* =========================================================================
              MAIN CONTENT: HEADER, EVENT GRID, PAGINATION
              ========================================================================= */}
          <main className="lg:col-span-3 space-y-6">
            {/* Toolbar: Result count & Desktop Sorting */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Showing <span className="font-semibold text-slate-900 dark:text-white">{startItemNumber}–{endItemNumber}</span> of{" "}
                <span className="font-semibold text-slate-900 dark:text-white">{totalItems}</span> events
              </div>

              {/* Desktop Sort Selector */}
              <div className="hidden lg:flex items-center gap-2 text-xs">
                <span className="text-slate-500 font-medium">Sort by</span>
                <Select value={sortBy} onValueChange={(val: any) => setSortBy(val)}>
                  <SelectTrigger className="w-[170px] h-9 text-xs rounded-md border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="upcoming">Date (Upcoming)</SelectItem>
                    <SelectItem value="latest">Date (Latest)</SelectItem>
                    <SelectItem value="title">Event Name (A to Z)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Active Filters Pill Bar */}
            {activeFiltersCount > 0 && (
              <div className="flex flex-wrap items-center gap-2 py-1">
                <span className="text-xs text-slate-500 font-medium">Active filters:</span>
                {appliedSearch && (
                  <span className="inline-flex items-center gap-1.5 text-xs bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-900 px-2.5 py-0.5 rounded-xs">
                    Search: "{appliedSearch}"
                    <button onClick={handleClearSearch} className="hover:text-blue-900">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {selectedCategories.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1.5 text-xs bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-2.5 py-0.5 rounded-xs"
                  >
                    Category: {c}
                    <button onClick={() => handleCategoryCheckboxToggle(c)}>
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                {selectedDepartments.map((d) => (
                  <span
                    key={d}
                    className="inline-flex items-center gap-1.5 text-xs bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-2.5 py-0.5 rounded-xs"
                  >
                    Dept: {d}
                    <button onClick={() => handleDepartmentCheckboxToggle(d)}>
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                {selectedLocations.map((l) => (
                  <span
                    key={l}
                    className="inline-flex items-center gap-1.5 text-xs bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-2.5 py-0.5 rounded-xs"
                  >
                    Location: {l}
                    <button onClick={() => handleLocationCheckboxToggle(l)}>
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                {(startDate || endDate) && (
                  <span className="inline-flex items-center gap-1.5 text-xs bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-2.5 py-0.5 rounded-xs">
                    Dates: {startDate || "Any"} to {endDate || "Any"}
                    <button
                      onClick={() => {
                        setStartDate("");
                        setEndDate("");
                      }}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                <button
                  onClick={handleClearAllFilters}
                  className="text-xs text-blue-600 hover:underline font-semibold ml-1"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Event Grid: 3 columns on desktop, 2 on tablet, 1 on mobile */}
            {totalItems === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 p-8 space-y-4">
                <AlertCircle className="h-12 w-12 text-slate-400 mx-auto" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  No events found
                </h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  No scheduled events match your current filter criteria. Try adjusting your search query or reset sidebar filters.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearAllFilters}
                  className="h-9 px-4 text-xs font-semibold rounded-md border-slate-300 dark:border-slate-700"
                >
                  Clear All Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginatedEvents.map((event: UniversityEvent) => (
                  <Card
                    key={event.id}
                    className="flex flex-col h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden shadow-xs hover:border-slate-400 dark:hover:border-slate-600 transition-colors"
                  >
                    {/* Event Photograph with Category Label Badge */}
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <img
                        src={event.image}
                        alt={event.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <span
                        className={`absolute bottom-2.5 left-2.5 text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-xs shadow-xs ${getCategoryBadgeClass(
                          event.category
                        )}`}
                      >
                        {event.category}
                      </span>
                    </div>

                    {/* Card Content Body */}
                    <CardContent className="p-4 flex flex-col flex-1 space-y-3">
                      <div>
                        <h3 className="font-heading font-bold text-base leading-snug text-slate-900 dark:text-white line-clamp-1">
                          {event.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                          {event.description}
                        </p>
                      </div>

                      {/* Metadata: Date & Time, Venue, Department */}
                      <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800/80 mt-auto">
                        <div className="flex items-center gap-2">
                          <CalendarDays className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                          <span className="font-medium truncate">{event.formattedDate}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">{event.venue}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">{event.organizer}</span>
                        </div>
                      </div>

                      {/* Action Button: Rectangular with small corner radius */}
                      <div className="pt-2">
                        <Link href={`/event/${event.id}`} className="block w-full">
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

            {/* =========================================================================
                7. PAGINATION CONTROLS
                Centered at the bottom with Previous, Page Numbers, Next
                ========================================================================= */}
            {totalPages > 1 && (
              <div className="pt-8 pb-4 flex items-center justify-center gap-2">
                {/* Previous Page Button */}
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="h-9 w-9 rounded-md border-slate-300 dark:border-slate-700"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                {/* Numbered Page Buttons */}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                  const isCurrent = currentPage === pageNum;
                  return (
                    <Button
                      key={pageNum}
                      variant={isCurrent ? "default" : "outline"}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`h-9 w-9 p-0 rounded-md text-xs font-semibold ${
                        isCurrent
                          ? "bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
                          : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                      aria-current={isCurrent ? "page" : undefined}
                    >
                      {pageNum}
                    </Button>
                  );
                })}

                {/* Next Page Button */}
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="h-9 w-9 rounded-md border-slate-300 dark:border-slate-700"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
