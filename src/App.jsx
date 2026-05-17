import { useEffect, useState, useCallback } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  CalendarDays, 
  LifeBuoy, 
  Search,
  Activity,
  CheckCircle2,
  Clock,
  Eye,
  Inbox,
  RefreshCw
} from 'lucide-react';

export default function App() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [isSyncing, setIsSyncing] = useState(false);

  const fetchCustomers = useCallback(async (isBackground = false) => {
    setIsSyncing(true);
    if (!isBackground) {
      setLoading(true);
    }
    try {
      const res = await fetch('https://n8n.mittul.codes/webhook/get-customers');
      const data = await res.json();
      
      // Handle both array responses and single object responses from n8n
      let parsedData = [];
      if (Array.isArray(data)) {
        // Map n8n's structure [{json: {Name: ...}}] to the format our app expects
        parsedData = data.map(item => {
          const payload = item.json || item; // Fallback to item itself if not wrapped in .json
          return {
            customer_id: payload.Customer_ID || payload.customer_id,
            customer_name: payload.Name || payload.customer_name,
            phone: payload.Phone || payload.phone,
            address: payload.Address || payload.address,
            service: payload.Service || payload.service,
            created_at: payload.Created_At || payload.created_at
          };
        });
      } else if (typeof data === 'object' && data !== null) {
        // If n8n returns a single object
        const payload = data.json || data;
        parsedData = [{
          customer_id: payload.Customer_ID || payload.customer_id,
          customer_name: payload.Name || payload.customer_name,
          phone: payload.Phone || payload.phone,
          address: payload.Address || payload.address,
          service: payload.Service || payload.service,
          created_at: payload.Created_At || payload.created_at
        }];
      }
      
      setCustomers(parsedData);
    } catch (err) {
      console.error(err);
    } finally {
      if (!isBackground) {
        setLoading(false);
      }
      setIsSyncing(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchCustomers(false);
  }, [fetchCustomers]);

  // Polling every 5 seconds
  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchCustomers(true); // background sync
    }, 5000);
    return () => clearInterval(intervalId);
  }, [fetchCustomers]);

  const filteredCustomers = customers
    .filter((customer) => {
      const name = customer.customer_name || '';
      const phone = customer.phone || '';
      const service = customer.service || '';

      return (
        name.toLowerCase().includes(search.toLowerCase()) ||
        String(phone).includes(search) ||
        service.toLowerCase().includes(search.toLowerCase())
      );
    })
    .sort((a, b) => {
      const dateA = new Date(a.created_at || 0).getTime();
      const dateB = new Date(b.created_at || 0).getTime();
      
      // Handle invalid date strings
      const timeA = isNaN(dateA) ? 0 : dateA;
      const timeB = isNaN(dateB) ? 0 : dateB;
      
      if (timeA !== timeB) {
        return timeB - timeA; // Newest first
      }
      
      // Fallback to customer_id (assuming higher ID = newer)
      const idA = parseInt(a.customer_id) || 0;
      const idB = parseInt(b.customer_id) || 0;
      return idB - idA;
    });

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <h1>
          <LayoutDashboard size={24} color="#3b82f6" />
          <span>Owner Panel</span>
        </h1>

        <nav className="nav-menu">
          <button 
            className={`nav-item ${activeTab === 'Dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('Dashboard')}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </button>

          <button 
            className={`nav-item ${activeTab === 'Customers' ? 'active' : ''}`}
            onClick={() => setActiveTab('Customers')}
          >
            <Users size={20} />
            <span>Customers</span>
          </button>

          <button 
            className={`nav-item ${activeTab === 'Bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('Bookings')}
          >
            <CalendarDays size={20} />
            <span>Bookings</span>
          </button>

          <button 
            className={`nav-item ${activeTab === 'Support' ? 'active' : ''}`}
            onClick={() => setActiveTab('Support')}
          >
            <LifeBuoy size={20} />
            <span>Support</span>
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Header */}
        <div className="header">
          <div className="header-title">
            <h2>{activeTab}</h2>
            <p>Live customer and booking management</p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button 
              className="btn-action" 
              onClick={fetchCustomers}
              disabled={isSyncing}
              style={{ padding: '0.8rem 1rem', height: '100%', borderRadius: '1rem' }}
            >
              <RefreshCw size={18} className={isSyncing ? "spinner" : ""} style={isSyncing ? {border: 'none', margin: 0, width: '18px', height: '18px', animation: 'spin 2s linear infinite'} : {}} />
              {isSyncing ? 'Syncing...' : 'Sync Data'}
            </button>
            <div className="search-container">
              <Search size={20} className="search-icon" />
              <input
                type="text"
                placeholder="Search customer, phone, service..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input"
              />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon"><Users size={24} /></div>
              <span className="stat-title">Total Customers</span>
            </div>
            <h3 className="stat-value">{customers.length}</h3>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon"><Activity size={24} /></div>
              <span className="stat-title">Today's Bookings</span>
            </div>
            {/* TODO: Wire up to real backend data */}
            <h3 className="stat-value">0</h3>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon"><Clock size={24} /></div>
              <span className="stat-title">Pending Services</span>
            </div>
            {/* TODO: Wire up to real backend data */}
            <h3 className="stat-value">0</h3>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon"><CheckCircle2 size={24} /></div>
              <span className="stat-title">Active Support</span>
            </div>
            {/* TODO: Wire up to real backend data */}
            <h3 className="stat-value">0</h3>
          </div>
        </div>

        {/* Customer Table */}
        <div className="table-container">
          <div className="table-header">
            <h3>Recent Customers</h3>
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading data...</p>
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="empty-state">
              <Inbox size={48} className="empty-state-icon mx-auto" style={{ margin: '0 auto', display: 'block' }} />
              <h4>No records found</h4>
              <p>Ensure your n8n workflow is returning the correct array of customer data.</p>
              {customers.length > 0 && <p style={{marginTop: '1rem', color: '#f59e0b'}}>Raw data received: {JSON.stringify(customers[0])}</p>}
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Address</th>
                    <th>Service</th>
                    <th>Created</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCustomers.map((customer, index) => (
                    <tr key={index}>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                        #{customer.customer_id || '---'}
                      </td>
                      <td style={{ fontWeight: '500' }}>{customer.customer_name || 'N/A'}</td>
                      <td>{customer.phone || 'N/A'}</td>
                      <td style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {customer.address || 'N/A'}
                      </td>
                      <td>
                        <span className="badge badge-service">
                          {customer.service || 'N/A'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>{customer.created_at || 'N/A'}</td>
                      <td>
                        <button className="btn-action">
                          <Eye size={16} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
