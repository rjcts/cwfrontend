import React from 'react';
import { Container, Card, ListGroup, Badge } from 'react-bootstrap';

// Mock data for notifications
const mockNotifications = [
    {
        id: 1,
        type: 'Claim Update',
        message: 'Claim #CW-2025-001 has been approved. Payment processing initiated.',
        time: '2 hours ago',
        read: false,
        variant: 'success'
    },
    {
        id: 2,
        type: 'Policy Renewal',
        message: 'Your Policy ID POL-1002 is due for renewal on 2026-03-01.',
        time: 'Yesterday',
        read: false,
        variant: 'warning'
    },
    {
        id: 3,
        type: 'System Alert',
        message: 'Scheduled maintenance complete. The system is now fully operational.',
        time: '2 days ago',
        read: true,
        variant: 'info'
    },
    {
        id: 4,
        type: 'Claim Update',
        message: 'Action required: Documents missing for Claim #CW-2025-002.',
        time: '1 week ago',
        read: true,
        variant: 'danger'
    },
];

const NotificationList = () => {
    // Count unread notifications
    const unreadCount = mockNotifications.filter(n => !n.read).length;

    return (
        <Container className="my-5" style={{ maxWidth: '700px' }}>
            {/* Reduced heading size from h2 to h4 */}
            <h4 className="mb-4 d-flex justify-content-between align-items-center border-bottom pb-2">
                Notification Center 
                {unreadCount > 0 && (
                    // Reduced badge size (removed fs-6 class)
                    <Badge bg="secondary" className='fw-semibold fs-6 '>{unreadCount} New</Badge>
                )}
            </h4>

            <Card className="border-0"> 
                <ListGroup variant="flush">
                    {mockNotifications.length > 0 ? (
                        mockNotifications.map(notification => (
                            <ListGroup.Item 
                                key={notification.id} 
                                action 
                                // Apply bg-light only if unread, otherwise no background
                                className={`d-flex justify-content-between align-items-start py-3 ${!notification.read ? 'bg-light' : 'text-muted'}`}
                            >
                                <div className="me-3">
                                    {/* Text color and weight change based on read status */}
                                    <div className={`mb-1 ${!notification.read ? 'fw-bold text-dark' : 'fw-normal text-secondary'}`}>
                                        {notification.type} 
                                        {/* Simplified 'New' badge */}
                                        {!notification.read && <Badge bg="danger" className="ms-2">New</Badge>}
                                    </div>
                                    {/* Message is slightly dimmed if read */}
                                    <small className={`${!notification.read ? 'text-dark' : 'text-muted'}`}>{notification.message}</small>
                                </div>
                                
                                {/* Time is simple and small, right-aligned */}
                                <div className="text-end flex-shrink-0">
                                    <small className="d-block text-muted">{notification.time}</small>
                                </div>
                            </ListGroup.Item>
                        ))
                    ) : (
                        <ListGroup.Item className="text-center py-5 text-muted">
                            <i className="bi bi-bell-slash fs-3 d-block mb-2"></i>
                            You are all caught up. No new notifications.
                        </ListGroup.Item>
                    )}
                </ListGroup>
            </Card>
        </Container>
    );
};

export default NotificationList;