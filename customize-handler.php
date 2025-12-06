<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'vendor/autoload.php';

if ($_SERVER["REQUEST_METHOD"] === "POST") {
  // 🛡️ Honeypot spam check
  if (!empty($_POST['honeypot'])) {
    exit; // Bot detected
  }

  // 📝 Collect form fields
  $name    = isset($_POST['name']) ? htmlspecialchars(trim($_POST['name'])) : '';
  $email   = isset($_POST['email']) ? filter_var(trim($_POST['email']), FILTER_SANITIZE_EMAIL) : '';
  $details = isset($_POST['details']) ? htmlspecialchars(trim($_POST['details'])) : '';

  // ✅ Required field validation (product removed)
  if (empty($name) || empty($email) || empty($details)) {
    echo "Please fill out all required fields.";
    exit;
  }

  // 🚫 Prevent header injection
  if (preg_match("/[\r\n]/", $name) || preg_match("/[\r\n]/", $email)) {
    echo "Invalid input.";
    exit;
  }

  // 🔐 Microsoft 365 credentials (use app password)
  $smtpUser = 'lyd@craftedbybug.com';
  $smtpPass = 'zyvnwwxsddwyrwqx'; // Replace with your actual app password

  // ✉️ Email to Lydia
  $mailToLydia = new PHPMailer(true);
  try {
    $mailToLydia->SMTPDebug = 0;
    $mailToLydia->isSMTP();
    $mailToLydia->Host = 'smtp.office365.com';
    $mailToLydia->SMTPAuth = true;
    $mailToLydia->Username = $smtpUser;
    $mailToLydia->Password = $smtpPass;
    $mailToLydia->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mailToLydia->Port = 587;

    $mailToLydia->setFrom($smtpUser, 'Crafted by Bug');
    $mailToLydia->addAddress($smtpUser);
    $mailToLydia->Subject = 'New Custom Order Request [Group: Custom]';
    $mailToLydia->Body = "Name: $name\nEmail: $email\nDetails:\n$details";

    // 📎 Attach uploaded image if present
    if (isset($_FILES['customImage']) && $_FILES['customImage']['error'] === UPLOAD_ERR_OK) {
      $uploadPath = $_FILES['customImage']['tmp_name'];
      $originalName = basename($_FILES['customImage']['name']);
      $mailToLydia->addAttachment($uploadPath, $originalName);
    } elseif (isset($_FILES['customImage']) && $_FILES['customImage']['error'] !== UPLOAD_ERR_NO_FILE) {
      error_log("Upload error: " . $_FILES['customImage']['error']);
    }

    $mailToLydia->send();
  } catch (Exception $e) {
    error_log("Customize message failed: " . $mailToLydia->ErrorInfo);
    echo "Message could not be sent. Error: " . $mailToLydia->ErrorInfo;
    exit;
  }

  // 🤖 Auto-reply to customer
  $autoReply = new PHPMailer(true);
  try {
    $autoReply->isSMTP();
    $autoReply->Host = 'smtp.office365.com';
    $autoReply->SMTPAuth = true;
    $autoReply->Username = $smtpUser;
    $autoReply->Password = $smtpPass;
    $autoReply->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $autoReply->Port = 587;

    $autoReply->setFrom($smtpUser, 'Crafted by Bug');
    $autoReply->addAddress($email);
    $autoReply->Subject = 'Your Custom Order Request';
    $autoReply->Body = "Hi $name,\n\nThank you for submitting your custom order request! I’ll review your details and get back to you within 48 hours.\n\nWarm hugs,\nLydia";

    $autoReply->send();
  } catch (Exception $e) {
    error_log("Auto-reply failed: " . $autoReply->ErrorInfo);
  }

  // ✅ Redirect to thank-you page
  header("Location: https://craftedbybug.com/thank-you.html");
  exit;
}
?>