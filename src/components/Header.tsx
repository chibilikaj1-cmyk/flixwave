import React, { useState } from 'react';
import { Film, Search, Tv, Menu, X, Play, Crown, Bell, ChevronDown } from 'lucide-react';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onSearch: (query: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onShowPlans: () => void;
}

export default function Header({ currentTab, setCurrentTab, onSearch, searchQuery, setSearchQuery, onShowPlans }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
    setShowSearch(false);
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: Film },
    { id: 'movies', label: 'Movies', icon: Play },
    { id: 'tv', label: 'TV Series', icon: Tv },
  ];

  return (
    <>
      {/* Top promo bar */}
      <div className="bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 text-white text-center py-2 text-xs font-bold tracking-wide">
        🎬 Enjoy unlimited movies & TV — <button onClick={onShowPlans} className="underline hover:no-underline font-black">Upgrade to Premium</button> · Cancel anytime
      </div>

      <header className="sticky top-0 z-50 w-full border-b border-zinc-800/60 bg-zinc-950/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <div className="flex cursor-pointer items-center gap-2.5 shrink-0"
            onClick={() => { setCurrentTab('home'); onSearch(''); setSearchQuery(''); }}>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-rose-600 to-amber-500 shadow-lg shadow-rose-500/30">
              <Film className="h-5 w-5 text-white stroke-[2.5]" />
            </div>
            <span className="text-xl font-black tracking-tight text-white hidden sm:block">
              Flix<span className="bg-gradient-to-r from-rose-400 to-amber-400 bg-clip-text text-transparent">Wave</span>
            </span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button key={item.id} onClick={() => { setCurrentTab(item.id); onSearch(''); setSearchQuery(''); }}
                  className={`relative flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${isActive ? 'text-white bg-white/8' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}>
                  <Icon className="h-4 w-4" />
                  {item.label}
                  {isActive && <span className="absolute bottom-0 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-rose-500" />}
                </button>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Search */}
            <form onSubmit={handleSearchSubmit} className="hidden sm:flex relative">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" />
                <input type="text" placeholder="Search titles..." value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-44 focus:w-56 transition-all duration-300 rounded-full border border-zinc-800 bg-zinc-900/70 py-1.5 pl-9 pr-4 text-xs text-zinc-100 placeholder-zinc-500 focus:border-rose-500/50 focus:bg-zinc-900 focus:outline-none" />
              </div>
            </form>

            {/* Premium button */}
            <button onClick={onShowPlans}
              className="hidden sm:flex items-center gap-1.5 bg-gradient-to-r from-rose-600 to-amber-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:opacity-90 transition-all shadow-lg shadow-rose-500/20">
              <Crown className="h-3.5 w-3.5" />
              Go Premium
            </button>

            {/* Mobile menu */}
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 hover:text-white md:hidden">
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="border-t border-zinc-800 bg-zinc-950 px-4 py-4 md:hidden">
            <form onSubmit={handleSearchSubmit} className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              <input type="text" placeholder="Search movies & TV..." value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-full border border-zinc-800 bg-zinc-900 py-2.5 pl-10 pr-4 text-sm text-zinc-100 placeholder-zinc-500 focus:border-rose-500 focus:outline-none" />
            </form>
            <div className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;
                return (
                  <button key={item.id} onClick={() => { setCurrentTab(item.id); onSearch(''); setSearchQuery(''); setIsMobileMenuOpen(false); }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${isActive ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'}`}>
                    <Icon className="h-5 w-5" />{item.label}
                  </button>
                );
              })}
              <button onClick={() => { onShowPlans(); setIsMobileMenuOpen(false); }}
                className="flex w-full items-center justify-center gap-2 mt-3 bg-gradient-to-r from-rose-600 to-amber-500 text-white py-3 rounded-xl font-bold text-sm">
                <Crown className="h-4 w-4" /> Go Premium
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
