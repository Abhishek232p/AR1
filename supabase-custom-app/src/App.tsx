import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { Session } from '@supabase/supabase-js';
import Auth from './components/Auth';
import Account from './components/Account';
import TodoList from './components/TodoList';

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="container">
        <div className="content">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <h1>Supabase Custom App</h1>
        {session && (
          <button 
            onClick={() => supabase.auth.signOut()}
            className="button"
          >
            Sign Out
          </button>
        )}
      </div>

      {!session ? (
        <Auth />
      ) : (
        <>
          <Account session={session} />
          <TodoList session={session} />
        </>
      )}
    </div>
  );
}

export default App;