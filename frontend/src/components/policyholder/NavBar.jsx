import { Navbar, Container, Stack, Dropdown } from "react-bootstrap";
import { Gear, PersonCircle } from "react-bootstrap-icons";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { getFullName } from "../../utils/formatters.js";

export default function AppNavbar() {

  const {logout} = useAuth();

  const navigate = useNavigate();
  const { user } = useAuth();

  const handleOpenNotificationSettings = () => {
    navigate("/policyholder/settings/notifications");
  };
  const handleOpenHelp = () => {
    navigate("/policyholder/help");
  };
  const handleOpenPrivacyPolicy = () => {
    navigate("/policyholder/legal?t=privacy-policy");
  };

  const handleChangePassword = () => {
    navigate("/policyholder/settings/change-password");
  };

  const handleSignOut = () => {
    logout();
    navigate("/");
  };

  const handleProfileClick = () => {
    navigate("/policyholder/profile");
  };



  return (
    <Navbar bg="white" expand="md" className="shadow-sm py-3  px-2">
      <Container fluid>

        <h1 className="h4 mb-0 ms-3" onClick={() => navigate("/policyholder")} style={{ cursor: 'pointer' }}>
          <span className="fw-semibold text-success">Claim</span>Wise
        </h1>


        <Navbar.Toggle aria-controls="claimwise-navbar" />

        
        <Navbar.Collapse
          id="claimwise-navbar"
          className="justify-content-end"
        >
          <Stack
            direction="horizontal"
            gap={3}
            className="mx-2 align-items-center"
          >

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
                <div className="fw-semibold text-dark small"> {user.personal ? getFullName(user.personal) : "John Doe"}</div>
                <small className="text-muted d-block" style={{ fontSize: '0.7rem' }}>{user.userId || "CW-2025-001"}</small>
              </div>
            </div>


            {/* SETTINGS DROPDOWN (Gear Icon) */}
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

              <Dropdown.Menu className="mt-2">
                <Dropdown.Item onClick={handleChangePassword}>
                  <i className="bi bi-key me-2" />
                  Change Password
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleOpenHelp}>
                  <i className="bi bi-question-circle me-2" />
                  Help & Support
                </Dropdown.Item>
                <Dropdown.Item onClick={handleOpenPrivacyPolicy}>
                  <i className="bi bi-shield-lock me-2" />
                  Privacy Policy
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