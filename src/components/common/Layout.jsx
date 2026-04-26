import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen" style={{ background: '#0f0f1a' }}>
      <Sidebar />
      <TopBar />
      {/* Main content — offset by sidebar width on desktop */}
      <main className="md:ml-[185px] min-h-screen pt-14 md:pt-0">
        <div className="p-6 md:p-8 max-w-5xl">
          {children}
        </div>
      </main>
    </div>
  );
}
