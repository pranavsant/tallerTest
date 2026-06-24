import CalendarPage from "./pages/CalendarPage";

export default function App(): JSX.Element {
  return (
    <div className="app">
      <header className="app-header">
        <span className="app-logo">📅 Calendar App</span>
      </header>

      <main className="app-main">
        <CalendarPage />
      </main>

      <footer className="app-footer">
        <p>Events are saved in your browser.</p>
      </footer>
    </div>
  );
}
