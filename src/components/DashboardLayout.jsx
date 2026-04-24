import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function DashboardLayout({ children, title, subtitle }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <TopBar title={title} subtitle={subtitle} />
        <div className="page-content">
          {children}
        </div>
      </div>
    </div>
  );
}
