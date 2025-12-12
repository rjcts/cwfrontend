import { Navbar, Container, Row, Col, Stack, Dropdown } from "react-bootstrap";
import { Bell, Gear, PersonCircle } from "react-bootstrap-icons";

export default function AppNavbar() {
  const handleOpenNotifications = () => {
    console.log("Open notifications");
  };

  const handleChangePassword = () => {
    window.location.href = "/change-password";
  };

  const handleSignOut = () => {
    window.location.href = "/";
  };
  const handleProfileClick = () => {
    alert("Profile clicked");
  };

  return (
    <Navbar bg="white" expand="md" className="shadow-sm py-2 ">
      <Container fluid>
        {/* LEFT SIDE */}
        {/* <Navbar.Brand className="d-flex flex-column">
          <span className="fw-bold fs-4 text-success">ClaimWise</span>
          <small className="text-muted" style={{ marginTop: "-6px" }}>
            Claim Management System
          </small>
        </Navbar.Brand> */}
        <div className="text-center">
        <h1 className="h4 mb-1">
          <span className="fw-semibold text-success">Claim</span>Wise
        </h1>
        {/* <p className="text-muted mb-0">Claims processing system</p> */}
      </div>

        {/* Toggle for mobile */}
        <Navbar.Toggle aria-controls="claimwise-navbar" />

        {/* RIGHT SIDE */}
        <Navbar.Collapse
          id="claimwise-navbar"
          className="justify-content-end pe-3" // 👈 right padding for the whole section
        >
          <Stack
            direction="horizontal"
            gap={3}
            className="align-items-center pe-2" // 👈 optional extra end padding within the stack
          >
            {/* USER INFO — with shadow and right padding */}
            <Row
              className="g-2 align-items-center my-auto rounded-2 px-2 py-1 bg-white pe-2" // 👈 right padding for the user block
              style={{ border: "1px solid #f1f1f1" }}
            >
              <Col xs="auto" className="d-flex align-items-center">
                <PersonCircle size={28} className="text-secondary" onClick={handleProfileClick} />
              </Col>
              <Col>
                <div className="lh-sm">
                  <div className="fw-semibold text-dark">John Doe</div>
                  <small className="text-muted d-block">Claim ID: CW-2025-001</small>
                </div>
              </Col>
            </Row>

            {/* NOTIFICATION */}
            <Bell
              size={22}
              className="text-secondary cursor-pointer me-3" // 👈 margin-right before Gear
              role="button"
              title="Notifications"
            />

            {/* SETTINGS - dropdown added */}
            <Dropdown align="end">
              <Dropdown.Toggle
                id="settingsDropdown"
                bsPrefix ="no-caret"
                variant="link"
                className="text-secondary p-0"
                aria-label="Open settings menu"
              >
                <Gear size={22} className="text-secondary cursor-pointer" role="button" title="Settings" />
              </Dropdown.Toggle>
              
              <Dropdown.Menu>
                <Dropdown.Item onClick={handleOpenNotifications}>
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