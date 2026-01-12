import { Navbar, Container, Stack, Dropdown, Nav } from "react-bootstrap";
import { Bell, Gear, PersonCircle } from "react-bootstrap-icons";
import { useNavigate, useLocation } from "react-router-dom";

export default function AppNavbar() {

  const navigate = useNavigate();
  const location = useLocation();

  const handleOpenNotifications = () => {
    navigate("/admin/notifications");
  };
  const handleOpenNotificationSettings = () => {
    navigate("/admin/settings/notifications");
  };

  const handleChangePassword = () => {
    navigate("/admin/settings/change-password");
  };

  const handleSignOut = () => {
    navigate("/");
  };

  const handleProfileClick = () => {
    navigate("/admin/profile");
    alert("Profile clicked / Navigate to /admin/profile");
  };

  const menuItems = [
    { label: "Home", path: "/admin" },
    { label: "Policyholder", path: "/admin/policyholders" },
    { label: "Policy", path: "/admin/policies" },
    { label: "Claims", path: "/admin/claims" },
    { label: "Payouts", path: "/admin/payouts" },
    { label: "Analytics", path: "/admin/analytics" },
  ];

  return (
    <Navbar expand="md" className="shadow-sm py-3 px-2" style={{backgroundColor: "white"}} >
      <Container fluid>
        {/* LEFT SIDE: Brand/Logo */}
        <h1 className="h4 mb-0 ms-3 " onClick={() => navigate("/admin")} style={{ cursor: 'pointer' }}>
          <span className="fw-semibold text-success">Claim</span>Wise 
          <span className="fs-6 ms-1 text-muted">Admin</span>
        </h1>

        {/* Toggle for mobile */}
        <Navbar.Toggle aria-controls="admin-navbar" />

        {/* CENTER: Navigation Menu */}
        <Navbar.Collapse id="admin-navbar" >
          <Nav className="mx-auto">
            {menuItems.map((item) => (
              <Nav.Link
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`mx-1 ${location.pathname === item.path ? 'text-black fw-semibold' : 'text-secondary'}`}
                style={{ cursor: 'pointer' }}
              >
                {item.label}
              </Nav.Link>
            ))}
          </Nav>

          {/* RIGHT SIDE: Navigation Items */}
          <Stack
            direction="horizontal"
            gap={3}
            className="ms-auto align-items-center"
          >
            {/* 1. CONSOLIDATED PROFILE BLOCK (Icon + Text in a single clickable container) */}
            <div
              className="d-flex align-items-center rounded-2 px-3 py-1 bg-light hover-shadow cursor-pointer"
              style={{ border: "1px solid #f1f1f1" }}
              onClick={handleProfileClick}
              role="button"
            >
              {/* Profile Icon */}
              <PersonCircle size={24} className="text-secondary me-2" />

              {/* Name and ID */}
              <div className="lh-sm">
                <div className="fw-semibold text-dark small">Admin User</div>
                <small className="text-muted d-block" style={{ fontSize: '0.7rem' }}>ADM-001</small>
              </div>
            </div>

            {/* 2. NOTIFICATION ICON BUTTON */}
            <button
              onClick={handleOpenNotifications}
              className="btn btn-sm p-0"
              aria-label="Notifications"
            >
              <Bell size={24} className="text-secondary" />
            </button>

            {/* 3. SETTINGS DROPDOWN (Gear Icon) */}
            <Dropdown align="end">
              <Dropdown.Toggle
                id="settingsDropdown"
                bsPrefix="no-caret"
                variant="link"
                className="text-secondary p-0"
                aria-label="Open settings menu"
              >
                <Gear size={24} className="text-secondary cursor-pointer" role="button" title="Settings" />
              </Dropdown.Toggle>

              <Dropdown.Menu>
                <Dropdown.Item onClick={handleOpenNotificationSettings}>
                  <i className="bi bi-bell me-2" />
                  Notification Settings
                </Dropdown.Item>
                <Dropdown.Item onClick={handleChangePassword}>
                  <i className="bi bi-key me-2" />
                  Change Password
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleSignOut} className="text-danger">
                  <i className="bi bi-box-arrow-right me-2" />
                  Sign Out
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </Stack>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
