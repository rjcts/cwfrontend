import React, { useState } from 'react';
import { Container, Card, Form, Button, Alert, Row, Col, Spinner, Navbar } from 'react-bootstrap';
import { useForm, FormProvider, useFormContext } from 'react-hook-form';

const defaultSettings = {
    inApp: {
        claim_status_change: true,
        document_request: true,
        policy_renewal: false,
        premium_due: true,
        system_alerts: true,
    },
    email: {
        claim_status_change: true,
        document_request: false,
        policy_renewal: true,
        premium_due: true,
        marketing_offers: false,
    },
};

const NotificationSettingsContent = () => {
    // Access RHF methods and state
    const { register, handleSubmit, formState: { isSubmitting } } = useFormContext();
    const [showAlert, setShowAlert] = useState(false);

    const optionLabels = {
        claim_status_change: "Claim Status Changes (Approved/Rejected)",
        document_request: "Action Required: Missing Documents",
        policy_renewal: "Policy Renewal Reminders",
        premium_due: "Premium Payment Reminders",
        system_alerts: "Critical System Alerts / Maintenance",
        marketing_offers: "Product Updates and Marketing Offers",
    };
    
    const inAppKeys = ['claim_status_change', 'document_request', 'policy_renewal', 'premium_due', 'system_alerts'];
    const emailKeys = ['claim_status_change', 'document_request', 'policy_renewal', 'premium_due', 'marketing_offers'];

    // Mock API Call
    const onSubmit = async (data) => {
        // Simulate network delay
        await new Promise((resolve) => setTimeout(resolve, 1500));
        console.log("Saving Settings:", data);
        setShowAlert(true);
        // Auto-hide alert after 5 seconds
        setTimeout(() => setShowAlert(false), 5000);
    };

    const renderCategoryList = (title, channel, keys) => (
        <Card className="shadow-sm h-100">
            <Card.Header className="bg-primary text-white fw-bold py-3">
                {title}
            </Card.Header>
            <Card.Body className="py-4">
                {keys.map(key => (
                    <Form.Check 
                        key={`${channel}-${key}`}
                        type="switch" // Changed to switch for a more modern toggle feel
                        label={optionLabels[key]}
                        id={`${channel}-${key}`}
                        {...register(`${channel}.${key}`)}
                        className="mb-3 custom-checkbox"
                    />
                ))}
            </Card.Body>
        </Card>
    );

    return (
        <>
        <Container className="my-5" style={{ maxWidth: '1000px' }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Notification Preferences</h2>
                {isSubmitting && <Spinner animation="border" size="sm" variant="primary" />}
            </div>

            {showAlert && (
                <Alert variant="success" onClose={() => setShowAlert(false)} dismissible className="shadow-sm">
                    <strong>Success!</strong> Your notification preferences have been updated.
                </Alert>
            )}

            <Form onSubmit={handleSubmit(onSubmit)}>
                <Row className="g-4 mb-4">
                    <Col lg={6}>
                        {renderCategoryList("In-App Notifications", "inApp", inAppKeys)}
                    </Col>
                    <Col lg={6}>
                        {renderCategoryList("Email Notifications", "email", emailKeys)}
                    </Col>
                </Row>
                
                <div className="text-center mt-4">
                    <Button 
                        type="submit" 
                        variant="success" 
                        size="lg"
                        className="px-5 shadow-sm"
                        disabled={isSubmitting}
                        >
                        {isSubmitting ? (
                            <>
                                <Spinner as="span" animation="grow" size="sm" role="status" aria-hidden="true" className="me-2" />
                                Saving...
                            </>
                        ) : 'Save Preferences'}
                    </Button>
                </div>
            </Form>
        </Container>
        </>
    );
};

const NotificationSettings = () => {
    const methods = useForm({
        defaultValues: defaultSettings,
    });

    return (
        <FormProvider {...methods}>
            <NotificationSettingsContent />
        </FormProvider>
    );
};

export default NotificationSettings;