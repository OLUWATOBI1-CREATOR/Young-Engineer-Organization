import emailjs from '@emailjs/browser';

// The user must configure these in their environment or .env.local file.
// For the preview to not crash if unconfigured, we handle errors gracefully.
const SERVICE_ID = (import.meta as any).env.VITE_EMAILJS_SERVICE_ID || 'dummy_service_id';
const TEMPLATE_ID = (import.meta as any).env.VITE_EMAILJS_TEMPLATE_ID || 'dummy_template_id';
const PUBLIC_KEY = (import.meta as any).env.VITE_EMAILJS_PUBLIC_KEY || 'dummy_public_key';

export async function sendCertificateEmail(
  studentEmail: string,
  studentName: string,
  courseName: string,
  credentialId: string,
  certificateLink: string,
  verificationLink: string,
  issueDate?: string
) {
  try {
    const docId = certificateLink.split('/certificate/')[1] || credentialId;

    const templateParams = {
      // Document ID and database ID synonyms
      id: docId,
      docId: docId,
      doc_id: docId,
      DOC_ID: docId,
      certificateId: docId,
      certificate_id: docId,
      certId: docId,
      cert_id: docId,

      // Recipient Email Synonyms (ensures EmailJS template matches any key name)
      to: studentEmail,
      to_email: studentEmail,
      toEmail: studentEmail,
      email: studentEmail,
      email_to: studentEmail,
      student_email: studentEmail,
      studentEmail: studentEmail,
      recipient_email: studentEmail,
      recipientEmail: studentEmail,
      recipient: studentEmail,
      receiver_email: studentEmail,
      receiverEmail: studentEmail,
      receiver: studentEmail,
      user_email: studentEmail,
      userEmail: studentEmail,
      contact_email: studentEmail,
      contactEmail: studentEmail,
      send_to: studentEmail,
      sendTo: studentEmail,
      mail: studentEmail,
      target_email: studentEmail,
      targetEmail: studentEmail,
      
      // Upper case and variations
      TO_EMAIL: studentEmail,
      EMAIL: studentEmail,
      TO: studentEmail,
      RECIPIENT_EMAIL: studentEmail,
      STUDENT_EMAIL: studentEmail,
      "email-to": studentEmail,
      "to-email": studentEmail,
      "student-email": studentEmail,
      "recipient-email": studentEmail,
      email_address: studentEmail,
      emailAddress: studentEmail,
      EMAIL_ADDRESS: studentEmail,
      "email-address": studentEmail,
      
      // Recipient Name Synonyms — Added extra fallback mappings
      to_name: studentName,
      toName: studentName,
      name: studentName,
      student: studentName,
      student_name: studentName,
      studentName: studentName,
      recipient_name: studentName,
      recipientName: studentName,
      receiver_name: studentName,
      receiverName: studentName,
      user_name: studentName,
      userName: studentName,
      username: studentName,
      TO_NAME: studentName,
      NAME: studentName,
      STUDENT: studentName,
      STUDENT_NAME: studentName,
      RECIPIENT: studentName,
      RECIPIENT_NAME: studentName,
      
      // Issue Date Synonyms
      date: issueDate || '',
      DATE: issueDate || '',
      issueDate: issueDate || '',
      issue_date: issueDate || '',
      issuedDate: issueDate || '',
      issued_date: issueDate || '',
      dateIssued: issueDate || '',
      date_issued: issueDate || '',
      issuedAt: issueDate || '',
      issued_at: issueDate || '',
      createdAt: issueDate || '',
      created_at: issueDate || '',
      ISSUE_DATE: issueDate || '',
      ISSUED_DATE: issueDate || '',
      "issue-date": issueDate || '',
      "issued-date": issueDate || '',
      "date-issued": issueDate || '',
      
      // Course Name Synonyms
      course_name: courseName,
      courseName: courseName,
      course_title: courseName,
      courseTitle: courseName,
      COURSE_NAME: courseName,
      
      // Credential ID Synonyms
      credential_id: credentialId,
      credentialId: credentialId,
      CREDENTIAL_ID: credentialId,
      
      // Certificate & Verification Link Synonyms
      certificate_link: certificateLink,
      certificateLink: certificateLink,
      CERTIFICATE_LINK: certificateLink,
      "certificate-link": certificateLink,
      
      certificate_url: certificateLink,
      certificateUrl: certificateLink,
      CERTIFICATE_URL: certificateLink,
      "certificate-url": certificateLink,

      cert_link: certificateLink,
      certLink: certificateLink,
      cert_url: certificateLink,
      certUrl: certificateLink,

      download_link: certificateLink,
      downloadLink: certificateLink,
      DOWNLOAD_LINK: certificateLink,
      "download-link": certificateLink,
      
      download_url: certificateLink,
      downloadUrl: certificateLink,
      DOWNLOAD_URL: certificateLink,
      "download-url": certificateLink,

      pdf_link: certificateLink,
      pdfLink: certificateLink,
      pdf_url: certificateLink,
      pdfUrl: certificateLink,

      link: certificateLink,
      LINK: certificateLink,
      url: certificateLink,
      URL: certificateLink,
      
      verification_link: verificationLink,
      verificationLink: verificationLink,
      VERIFICATION_LINK: verificationLink,
      "verification-link": verificationLink,
      
      verification_url: verificationLink,
      verificationUrl: verificationLink,
      VERIFICATION_URL: verificationLink,
      "verification-url": verificationLink,

      verify_link: verificationLink,
      verifyLink: verificationLink,
      verify_url: verificationLink,
      verifyUrl: verificationLink,
      
      // Additional properties
      reply_to: 'admin@youngengineers.edu'
    };

    console.log("🔵 Attempting to send EmailJS message with template params:", templateParams);

    if (SERVICE_ID === 'dummy_service_id') {
      console.warn("⚠️ EmailJS is not configured. Email will not actually be sent.");
      console.log("Mock Email Payload:", templateParams);
      // Mock successful email sending to unblock the preview
      return true;
    }

    const response = await emailjs.send(
      SERVICE_ID,
      TEMPLATE_ID,
      templateParams,
      PUBLIC_KEY
    );

    return response.status === 200;
  } catch (error) {
    console.error('Failed to send certificate email:', error);
    return false;
  }
}
