import { useState } from 'react';
import { Container, Card, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { useForm, useFormContext } from 'react-hook-form'; // We'll use useFormContext for a nested component example

// Define the structure for RHF default values
const defaultSettings = {
    // In-App Notification Toggles
    inApp: {
        claim_status_change: true,
        document_request: true,
        policy_renewal: false,
        premium_due: true,
        system_alerts: true,
    },
    // Email Notification Toggles
    email: {
        claim_status_change: true,
        document_request: false,
        policy_renewal: true,
        premium_due: true,
        marketing_offers: false,
    },
};

// Component to handle the notification setting logic and structure
const NotificationSettingsContent = () => {
    // Use useFormContext assuming this component is nested within a FormProvider
    const { register, handleSubmit } = useFormContext();

    const [showAlert, setShowAlert] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Labels for the checkboxes
    const optionLabels = {
        claim_status_change: "Claim Status Changes (Approved/Rejected)",
        document_request: "Action Required: Missing Documents",
        policy_renewal: "Policy Renewal Reminders",
        premium_due: "Premium Payment Reminders",
        system_alerts: "Critical System Alerts / Maintenance",
        marketing_offers: "Product Updates and Marketing Offers",
    };
    
    // Categories to display in the In-App column
    const inAppKeys = ['claim_status_change', 'document_request', 'policy_renewal', 'premium_due', 'system_alerts'];
    
    // Categories to display in the Email column
    const emailKeys = ['claim_status_change', 'document_request', 'policy_renewal', 'premium_due', 'marketing_offers'];


    const onSubmit = (data) => {
        setIsSubmitting(true);
        console.log("Saving new notification settings:", data);
        alert("Notification settings saved successfully!");
    };

    // Helper function to render a single category list
    const renderCategoryList = (title, channel, keys) => (
        <Card className="shadow-sm h-100">
            <Card.Header className="bg-primary text-white fw-bold">{title}</Card.Header>
            <Card.Body>
                <Form.Group>
                    {keys.map(key => (
                        <Form.Check 
                            key={`${channel}-${key}`}
                            type="checkbox"
                            label={optionLabels[key]}
                            id={`${channel}-${key}`}
                            {...register(`${channel}.${key}`)}
                            className="mb-3"
                        />
                    ))}
                </Form.Group>
            </Card.Body>
        </Card>
    );

    return (
        <Container className="my-5" style={{ maxWidth: '1000px' }}>
            <h2 className="mb-4">Notification Preferences</h2>

            {showAlert && (
                <Alert variant="success" onClose={() => setShowAlert(false)} dismissible>
                    Settings saved successfully! Your notification preferences have been updated.
                </Alert>
            )}

            <Form onSubmit={handleSubmit(onSubmit)}>
                <Row className="g-4 mb-4">
                    {/* LEFT COLUMN: In-App Notifications */}
                    <Col md={6}>
                        {renderCategoryList("In-App Notifications", "inApp", inAppKeys)}
                    </Col>
                    
                    {/* RIGHT COLUMN: Email Notifications */}
                    <Col md={6}>
                        {renderCategoryList("Email Notifications", "email", emailKeys)}
                    </Col>
                </Row>
                
                <div className="text-center mt-4">
                    <Button 
                        type="submit" 
                        variant="success" 
                        size="lg"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Saving...' : 'Save Preferences'}
                    </Button>
                </div>
            </Form>
        </Container>
    );
};

// Main component that provides the FormContext
const NotificationSettings = () => {
    const methods = useForm({
        defaultValues: defaultSettings,
    });

    return (
        <methods.FormProvider {...methods}>
            <NotificationSettingsContent />
        </methods.FormProvider>
    );
};

export default NotificationSettings;