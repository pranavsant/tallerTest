import { Routes, Route, Navigate, Link } from "react-router-dom";
import CalendarPage from "./pages/CalendarPage";
import EventDetailPage from "./pages/EventDetailPage";
import NewEventPage from "./pages/NewEventPage";

export default function App(): JSX.Element {
  return (
    <div className="app">
      <header className="app-header">
        <Link to="/" className="app-logo">
          📅 Calendar App
        </Link>
        <nav className="app-nav">
          <Link to="/">Calendar</Link>
          <Link to="/events/new">New Event</Link>
        </nav>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/"                  element={<CalendarPage />} />
          <Route path="/events/new"        element={<NewEventPage />} />
          <Route path="/events/:id"        element={<EventDetailPage />} />
          <Route path="*"                  element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="app-footer">
        <p>Calendar App — Clean Architecture Demo</p>
      </footer>
    </div>
  );
}
