
import { Navbar, Container, Row, Col, Stack } from "react-bootstrap";
import { Bell, Gear, PersonCircle } from "react-bootstrap-icons";

export default function AppNavbar() {
  return (
    <Navbar bg="white" expand="md" className="shadow-sm py-2">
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
          className="justify-content-end pe-3"  // 👈 right padding for the whole section
        >
          <Stack
            direction="horizontal"
            gap={3}
            className="align-items-center pe-2" // 👈 optional extra end padding within the stack
          >
            {/* USER INFO — with shadow and right padding */}
            <Row
              className="g-2 align-items-center shadow-sm rounded-3 px-3 py-2 bg-white pe-3" // 👈 right padding for the user block
              style={{ border: "1px solid #f1f1f1" }}
            >
              <Col xs="auto">
                <PersonCircle size={36} className="text-secondary" />
              </Col>
              <Col>
                <div className="lh-sm">
                  <div className="fw-semibold text-dark">John Doe</div>
                  <small className="text-muted d-block">Claim ID: CW-2025-001</small>
                  <small className="text-muted d-block">john.doe@example.com</small>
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

            {/* SETTINGS */}
            <Gear
              size={22}
              className="text-secondary cursor-pointer"
              role="button"
              title="Settings"
            />
          </Stack>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
