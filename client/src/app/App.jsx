import { useEffect, useState } from "react";
import { AuthPage } from "../pages/AuthPage.jsx";
import { CreateStoryPage } from "../pages/CreateStoryPage.jsx";
import { StaticPrototypePage } from "../pages/StaticPrototypePage.jsx";
import { StoryViewerPage } from "../pages/StoryViewerPage.jsx";
import { supabase } from "../lib/supabaseClient.js";

// Gets the current URL path and search parameters.
function getPath() {
  return (window.location.pathname.replace(/\/$/, "") || "/") + window.location.search;
}

// Changes the URL and updates the application navigation.
function navigate(path) {
  window.history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

// Main application component that manages pages and navigation.
export default function App() {
  // Stores the current URL and separates the path from search parameters.
  const [fullPath, setPath] = useState(getPath);
  const path = fullPath.split("?")[0];

  // Stores the logged-in user and authentication loading status.
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Checks the user's login session and listens for authentication changes.
  useEffect(() => {
    let mounted = true;

    // Gets the current Supabase session.
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setUser(data.session?.user ?? null);
        setAuthLoading(false);
      }
    });

    // Updates the user when they log in or log out.
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => setUser(session?.user ?? null)
    );

    // Cleans up the authentication listener when the component unmounts.
    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Listens for browser back and forward navigation.
  useEffect(() => {
    const handlePopState = () => setPath(getPath());

    window.addEventListener("popstate", handlePopState);

    // Removes the event listener when the component unmounts.
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Redirects users who are not logged in away from the profile page.
  useEffect(() => {
    if (!authLoading && path === "/profile" && !user) navigate("/login");
  }, [authLoading, path, user]);

  // Handles navigation requests from different pages.
  function handleNavigate(nextPath) {
    if (nextPath !== fullPath) navigate(nextPath);
  }

  // Displays a loading message while checking the user's session.
  if (authLoading) return <div className="auth-loading">Loading DataOwls...</div>;

  // Selects which page to display based on the current URL.
  let page;
  switch (path) {
    // Homepage.
    case "/":
      page = <StaticPrototypePage page="home" user={user} onNavigate={handleNavigate} />;
      break;

    // Discover page.
    case "/discover":
      page = <StaticPrototypePage page="discover" user={user} onNavigate={handleNavigate} />;
      break;

    // Login page.
    case "/login":
      page = <AuthPage mode="login" onNavigate={handleNavigate} />;
      break;

    // Signup page.
    case "/signup":
      page = <AuthPage mode="signup" onNavigate={handleNavigate} />;
      break;

    // Create a new story.
    case "/stories/new":
      page = <CreateStoryPage user={user} onNavigate={handleNavigate} />;
      break;

    // Preview a story before publishing.
    case "/stories/new/preview":
      page = <CreateStoryPage preview onNavigate={handleNavigate} />;
      break;

    // Display the logged-in user's profile.
    case "/profile":
      page = user
        ? <StaticPrototypePage page="profile" user={user} onNavigate={handleNavigate} />
        : <AuthPage mode="login" onNavigate={handleNavigate} />;
      break;

    // Display another user's profile using their profile ID.
    case path.startsWith("/profile/") ? path : "":
      const profileId = path.split("/")[2];
      page = profileId
        ? <StaticPrototypePage
            page="profile"
            user={user}
            profileId={profileId}
            onNavigate={handleNavigate}
          />
        : <StaticPrototypePage page="home" user={user} onNavigate={handleNavigate} />;
      break;

    // Search page.
    case "/search":
      page = <StaticPrototypePage key={fullPath} page="search" user={user} onNavigate={handleNavigate} />;
      break;

    // Displays a story page or returns to the homepage for unknown routes.
    default:
      page = path.startsWith("/stories/")
        ? <StoryViewerPage storyId={path.split("/")[2]} />
        : <StaticPrototypePage page="home" user={user} onNavigate={handleNavigate} />;
  }

  // Displays the selected page.
  return page;
}
