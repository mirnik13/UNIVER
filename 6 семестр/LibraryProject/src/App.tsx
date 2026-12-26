/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Navbar from "./components/layout/Navbar";
import Hero from "./components/home/Hero";
import Sidebar from "./components/home/Sidebar";
import BookGrid from "./components/home/BookGrid";
import BookDetails from "./components/details/BookDetails";
import Reader from "./components/reader/Reader";
import Profile from "./components/profile/Profile";
import AdminPanel from "./components/admin/AdminPanel";
import RegisterPage from "./components/auth/RegisterPage";
import { useState } from "react";
import { BOOKS } from "./constants";

export default function App() {
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  const selectedBook = selectedBookId ? BOOKS.find(b => b.id === selectedBookId) : null;

  if (showRegister) {
    return (
      <RegisterPage 
        onBackToLogin={() => setShowRegister(false)} 
        onRegisterSuccess={() => setShowRegister(false)} 
      />
    );
  }

  if (isReading && selectedBook) {
    return <Reader book={selectedBook} onBack={() => setIsReading(false)} />;
  }

  const navigateHome = () => {
    setSelectedBookId(null);
    setShowProfile(false);
    setShowAdmin(false);
  };

  return (
    <div className="min-h-screen bg-[#fdfaf6] flex flex-col text-stone-800">
      <Navbar 
        onProfileClick={() => { setShowProfile(true); setShowAdmin(false); }} 
        onHomeClick={navigateHome} 
        onAdminClick={() => { setShowAdmin(true); setShowProfile(false); setSelectedBookId(null); }}
        onRegisterClick={() => setShowRegister(true)}
      />
      
      <div className="flex flex-1 pt-16">
        {!selectedBookId && !showProfile && !showAdmin && <Sidebar />}
        
        <main className={`flex-1 overflow-y-auto ${(!selectedBookId && !showProfile && !showAdmin) ? 'p-8 lg:p-12' : 'p-4'}`}>
          {showAdmin ? (
            <AdminPanel />
          ) : showProfile ? (
            <Profile 
              onBookSelect={(id) => {
                setSelectedBookId(id);
                setShowProfile(false);
              }}
              onBack={() => setShowProfile(false)}
            />
          ) : !selectedBookId ? (
            <>
              <Hero />
              <div className="mt-8">
                <BookGrid onBookSelect={setSelectedBookId} />
              </div>
            </>
          ) : (
            selectedBook && (
              <BookDetails 
                book={selectedBook} 
                onBack={() => setSelectedBookId(null)} 
                onStartReading={() => setIsReading(true)}
              />
            )
          )}
        </main>
      </div>
    </div>
  );
}

