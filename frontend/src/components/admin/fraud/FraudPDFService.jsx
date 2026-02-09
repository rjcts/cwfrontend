import React from 'react';
import { jsPDF } from 'jspdf';
// Changed: Import the autoTable function directly
import autoTable from 'jspdf-autotable';
import toast from 'react-hot-toast';

const FraudPDFService = ({ children, record }) => {
    
    const handleDownload = (e) => {
        e.preventDefault();
        e.stopPropagation();

        console.log("Attempting PDF generation for:", record);

        try {
            // Create new jsPDF instance
            const doc = new jsPDF({
                orientation: 'p',
                unit: 'mm',
                format: 'a4'
            });
            
            // LOGIC CHANGE: We check for the imported function instead of doc.autoTable
            if (typeof autoTable !== 'function') {
                throw new Error('autoTable library failed to load.');
            }
            
            const date = new Date().toLocaleString();

            // 1. Header with White Background
            doc.setFillColor(255, 255, 255); 
            doc.rect(0, 0, 210, 45, 'F');
            
            doc.setDrawColor(200, 200, 200);
            doc.setLineWidth(0.5);
            doc.line(0, 45, 210, 45);
            
            doc.setFontSize(24);
            doc.setFont(undefined, 'bold');
            
            doc.setTextColor(40, 167, 69); 
            doc.text("Claim", 14, 20);
            
            doc.setTextColor(0, 0, 0);
            const claimWidth = doc.getTextWidth("Claim");
            doc.text("Wise Analytics", 14 + claimWidth, 20);
            
            doc.setTextColor(108, 117, 125); 
            doc.setFontSize(10);
            doc.setFont(undefined, 'normal');
            doc.text("Fraud & Claims Console", 14, 28);
            
            doc.setFontSize(9);
            doc.setTextColor(100, 100, 100);
            doc.text(`Generated: ${date} • CONFIDENTIAL REPORT`, 14, 38);

            // 2. Alert Banner for Risk
            if (record.RiskLevel === 'High') {
                doc.setFillColor(220, 53, 69);
                doc.rect(0, 48, 210, 10, 'F');
                doc.setFontSize(11);
                doc.setTextColor(255, 255, 255);
                doc.setFont(undefined, 'bold');
                doc.text("! HIGH RISK - IMMEDIATE ATTENTION REQUIRED", 14, 55);
            } else if (record.RiskLevel === 'Medium') {
                doc.setFillColor(255, 193, 7);
                doc.rect(0, 48, 210, 10, 'F');
                doc.setFontSize(11);
                doc.setTextColor(0, 0, 0);
                doc.setFont(undefined, 'bold');
                doc.text("! MEDIUM RISK - REVIEW RECOMMENDED", 14, 55);
            }

            let yPosition = record.RiskLevel === 'High' || record.RiskLevel === 'Medium' ? 66 : 56;

            // 3. Claim Summary Section
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(14);
            doc.setFont(undefined, 'bold');
            doc.text('CLAIM SUMMARY', 14, yPosition);
            yPosition += 8;

            doc.setFontSize(11);
            doc.setFont(undefined, 'normal');
            doc.text(`Claim Reference: ${record.ClaimID}`, 14, yPosition);
            yPosition += 7;
            doc.text(`Payout ID: ${record.PayoutID}`, 14, yPosition);
            yPosition += 7;
            doc.text(`Amount: INR ${record.Amount.toLocaleString()}`, 14, yPosition);
            yPosition += 7;
            
            const riskColor = record.RiskLevel === 'High' ? [220, 53, 69] : 
                            record.RiskLevel === 'Medium' ? [255, 193, 7] : [23, 162, 184];
            doc.setTextColor(...riskColor);
            doc.setFont(undefined, 'bold');
            doc.text(`Risk Level: ${record.RiskLevel}`, 14, yPosition);
            doc.setTextColor(0, 0, 0);
            doc.setFont(undefined, 'normal');
            yPosition += 7;
            
            doc.text(`Auditor: ${record.ActionBy}`, 14, yPosition);
            yPosition += 7;
            doc.text(`Decision: ${record.Action}`, 14, yPosition);
            yPosition += 12;

            // 4. Detailed Audit Information Table
            // LOGIC CHANGE: Call autoTable(doc, { ... }) instead of doc.autoTable({ ... })
            autoTable(doc, {
                startY: yPosition,
                head: [['Audit Field', 'Details']],
                body: [
                    ['Payout ID', record.PayoutID],
                    ['Claim ID', record.ClaimID],
                    ['Claim Amount', `INR ${record.Amount.toLocaleString()}`],
                    ['Risk Assessment', record.RiskLevel],
                    ['Compliance Status', record.ComplianceStatus || 'N/A'],
                    ['Action Taken', record.Action],
                    ['Auditor Name', record.ActionBy],
                    ['Timestamp', record.Timestamp],
                    ['Audit Comments', record.Comments || 'No comments provided']
                ],
                theme: 'striped',
                headStyles: { 
                    fillColor: [40, 167, 69], 
                    textColor: [255, 255, 255],
                    fontSize: 11,
                    fontStyle: 'bold'
                },
                bodyStyles: {
                    fontSize: 10
                },
                columnStyles: {
                    0: { fontStyle: 'bold', cellWidth: 50 },
                    1: { cellWidth: 130 }
                }
            });

            // 5. Fraud Indicators Section
            const finalY = doc.lastAutoTable.finalY + 10;
            doc.setFontSize(12);
            doc.setFont(undefined, 'bold');
            doc.text('FRAUD INDICATORS ANALYSIS', 14, finalY);
            
            doc.setFontSize(10);
            doc.setFont(undefined, 'normal');
            let indicatorY = finalY + 7;
            
            const fraudIndicators = [];
            if (record.RiskLevel === 'High') {
                fraudIndicators.push('* Multiple suspicious patterns detected in claim history');
                fraudIndicators.push('* Amount significantly above average for claim type');
                fraudIndicators.push('* Documentation inconsistencies identified');
            } else if (record.RiskLevel === 'Medium') {
                fraudIndicators.push('* Minor irregularities detected requiring review');
                fraudIndicators.push('* Claim pattern warrants additional verification');
            } else {
                fraudIndicators.push('* No significant fraud indicators detected');
                fraudIndicators.push('* Standard processing guidelines followed');
            }
            
            if (record.ComplianceStatus === 'Failed') {
                fraudIndicators.push('* Failed compliance verification checks');
            }
            
            fraudIndicators.forEach(indicator => {
                doc.text(indicator, 14, indicatorY);
                indicatorY += 6;
            });

            // 6. Footer
            const pageHeight = doc.internal.pageSize.height;
            doc.setFillColor(240, 240, 240);
            doc.rect(0, pageHeight - 25, 210, 25, 'F');
            
            doc.setFontSize(8);
            doc.setTextColor(100, 100, 100);
            doc.text('This is a computer-generated fraud detection report from ClaimWise Analytics System.', 14, pageHeight - 18);
            doc.text('This document contains confidential information and should be handled according to company policy.', 14, pageHeight - 13);
            doc.text('For questions or concerns, contact the Fraud Investigation Unit.', 14, pageHeight - 8);

            // 7. Save
            const filename = `FraudReport_${record.ClaimID}_${record.RiskLevel}_${Date.now()}.pdf`;
            doc.save(filename);
            console.log("✅ Fraud report PDF generated successfully:", filename);

        } catch (err) {
            console.error("❌ PDF Generation Error:", err);
            toast.error(`Unable to generate fraud report: ${err.message}`);
        }
    };

    return (
        <div 
            onClick={handleDownload} 
            style={{ 
                cursor: 'pointer', 
                display: 'inline-flex',
                alignItems: 'center'
            }}
            role="button"
        >
            {children}
        </div>
    );
};

export default FraudPDFService;
