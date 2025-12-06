<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'vendor/autoload.php';

if ($_SERVER["REQUEST_METHOD"] === "POST") {
  if (!empty($_POST['honeypot'])) {
    exit; // Bot detected
  }

  $name = isset($_POST['name']) ? htmlspecialchars(trim($_POST['name'])) : '';
  $email = isset($_POST['email']) ? filter_var(trim($_POST['email']), FILTER_SANITIZE_EMAIL) : '';
  $message = isset($_POST['message']) ? htmlspecialchars(trim($_POST['message'])) : '';

  // Debug: log incoming POST data
  error_log("POST data: " . print_r($_POST, true));

  if (empty($name) || empty($email) || empty($message)) {
    echo "Fill out form completely before submitting.";
    exit;
  }

  if (preg_match("/[\r\n]/", $name) || preg_match("/[\r\n]/", $email)) {
    echo "Invalid input.";
    exit;
  }

  // SMTP credentials (use app password for 2FA accounts)
  $smtpUser = 'lyd@craftedbybug.com';
  $smtpPass = 'zyvnwwxsddwyrwqx'; // 🔐 Replace with ContactHandler app password

  // Send message to Lydia
  $mailToLydia = new PHPMailer(true);
  try {
    $mailToLydia->isSMTP();
    $mailToLydia->Host = 'smtp.office365.com';
    $mailToLydia->SMTPAuth = true;
    $mailToLydia->Username = $smtpUser;
    $mailToLydia->Password = $smtpPass;
    $mailToLydia->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mailToLydia->Port = 587;

    $mailToLydia->setFrom($smtpUser, 'Crafted by Bug');
    $mailToLydia->addAddress($smtpUser);
    $mailToLydia->Subject = 'New Contact Message [Group: Contact]';
    $mailToLydia->Body = "Name: $name\nEmail: $email\nMessage:\n$message";

    $mailToLydia->send();
  } catch (Exception $e) {
    error_log("Contact message failed: " . $mailToLydia->ErrorInfo);
    echo "Message could not be sent. Error: " . $mailToLydia->ErrorInfo;
    exit;
  }

  // Optional auto-reply to sender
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
    $autoReply->Subject = 'Thanks for reaching out!';
    $autoReply->Body = "Hi $name,\n\nThanks for contacting Crafted by Bug! I’ll get back to you shortly.\n\nWarm hugs,\nLydia";

    $autoReply->send();
  } catch (Exception $e) {
    error_log("Auto-reply failed: " . $autoReply->ErrorInfo);
  }

  header("Location: https://craftedbybug.com/thank-you.html");
  exit;
}
?>