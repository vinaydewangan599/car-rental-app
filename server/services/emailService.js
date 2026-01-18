import nodemailer from 'nodemailer';

/**
 * Email Service - Handles all email notifications
 */

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

/**
 * Send email utility
 */
const sendEmail = async (to, subject, html) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * 1. New Booking Email (to Owner)
 */
export const sendNewBookingEmail = async (ownerEmail, bookingData) => {
  const { ownerName, userName, userEmail, carName, pickupDate, returnDate, price } = bookingData;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
        .info-box { background: white; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #2563eb; }
        .info-row { display: flex; justify-content: space-between; margin: 10px 0; }
        .label { font-weight: bold; color: #666; }
        .value { color: #333; }
        .button { display: inline-block; background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🚗 New Booking Received!</h1>
        </div>
        <div class="content">
          <p>Hi <strong>${ownerName}</strong>,</p>
          <p>Great news! You have a new booking request for your car.</p>
          
          <div class="info-box">
            <h3 style="margin-top: 0; color: #2563eb;">Booking Details</h3>
            <div class="info-row">
              <span class="label">Customer:</span>
              <span class="value">${userName}</span>
            </div>
            <div class="info-row">
              <span class="label">Email:</span>
              <span class="value">${userEmail}</span>
            </div>
            <div class="info-row">
              <span class="label">Car:</span>
              <span class="value">${carName}</span>
            </div>
            <div class="info-row">
              <span class="label">Pickup Date:</span>
              <span class="value">${new Date(pickupDate).toLocaleDateString('en-IN')}</span>
            </div>
            <div class="info-row">
              <span class="label">Return Date:</span>
              <span class="value">${new Date(returnDate).toLocaleDateString('en-IN')}</span>
            </div>
            <div class="info-row">
              <span class="label">Total Amount:</span>
              <span class="value" style="font-size: 18px; font-weight: bold; color: #2563eb;">₹${price}</span>
            </div>
          </div>

          <center>
            <a href="${process.env.FRONTEND_URL}/owner/manage-bookings" class="button">
              View Booking Details
            </a>
          </center>

          <p style="color: #666; font-size: 14px; margin-top: 30px;">
            Please review and confirm/reject this booking from your dashboard.
          </p>
        </div>
        <div class="footer">
          <p>This is an automated email from Car Rental App</p>
          <p>© ${new Date().getFullYear()} Car Rental. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return await sendEmail(ownerEmail, '🚗 New Booking Request', html);
};

/**
 * 2. Booking Confirmed Email (to User)
 */
export const sendBookingConfirmedEmail = async (userEmail, bookingData) => {
  const { userName, carName, pickupDate, returnDate, price, carAddress } = bookingData;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #10b981; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
        .success-badge { background: #d1fae5; color: #065f46; padding: 10px 20px; border-radius: 20px; display: inline-block; margin: 20px 0; }
        .info-box { background: white; padding: 20px; margin: 20px 0; border-radius: 8px; }
        .info-row { display: flex; justify-content: space-between; margin: 10px 0; }
        .label { font-weight: bold; color: #666; }
        .button { display: inline-block; background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Booking Confirmed!</h1>
        </div>
        <div class="content">
          <p>Hi <strong>${userName}</strong>,</p>
          
          <center>
            <div class="success-badge">
              🎉 Your booking has been confirmed by the owner!
            </div>
          </center>

          <div class="info-box">
            <h3 style="margin-top: 0; color: #10b981;">Your Trip Details</h3>
            <div class="info-row">
              <span class="label">Car:</span>
              <span>${carName}</span>
            </div>
            <div class="info-row">
              <span class="label">Pickup Date:</span>
              <span>${new Date(pickupDate).toLocaleDateString('en-IN')}</span>
            </div>
            <div class="info-row">
              <span class="label">Return Date:</span>
              <span>${new Date(returnDate).toLocaleDateString('en-IN')}</span>
            </div>
            <div class="info-row">
              <span class="label">Pickup Address:</span>
              <span>${carAddress}</span>
            </div>
            <div class="info-row">
              <span class="label">Total Amount:</span>
              <span style="font-size: 18px; font-weight: bold; color: #10b981;">₹${price}</span>
            </div>
          </div>

          <center>
            <a href="${process.env.FRONTEND_URL}/my-bookings" class="button">
              View My Bookings
            </a>
          </center>

          <p style="background: #fef3c7; padding: 15px; border-radius: 6px; border-left: 4px solid #f59e0b; margin-top: 20px;">
            <strong>📌 Important:</strong> Please arrive on time at the pickup location. Contact the owner if you need any assistance.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  return await sendEmail(userEmail, '✅ Your Booking is Confirmed!', html);
};

/**
 * 3. Booking Cancelled Email (to User)
 */
export const sendBookingCancelledEmail = async (userEmail, bookingData) => {
  const { userName, carName, pickupDate, returnDate, reason } = bookingData;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #ef4444; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
        .info-box { background: white; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #ef4444; }
        .button { display: inline-block; background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>❌ Booking Cancelled</h1>
        </div>
        <div class="content">
          <p>Hi <strong>${userName}</strong>,</p>
          <p>We're sorry to inform you that your booking has been cancelled by the owner.</p>

          <div class="info-box">
            <h3 style="margin-top: 0; color: #ef4444;">Cancelled Booking Details</h3>
            <p><strong>Car:</strong> ${carName}</p>
            <p><strong>Pickup Date:</strong> ${new Date(pickupDate).toLocaleDateString('en-IN')}</p>
            <p><strong>Return Date:</strong> ${new Date(returnDate).toLocaleDateString('en-IN')}</p>
            ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
          </div>

          <p>Don't worry! You can browse other available cars on our platform.</p>

          <center>
            <a href="${process.env.FRONTEND_URL}/cars" class="button">
              Browse Available Cars
            </a>
          </center>
        </div>
      </div>
    </body>
    </html>
  `;

  return await sendEmail(userEmail, '❌ Booking Cancelled', html);
};