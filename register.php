<?php
header('Content-Type: application/json');
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
require 'vendor/autoload.php';

// 🔐 Microsoft 365 credentials
$smtpUser = 'Lyd@craftedbybug.com';
$smtpPass = 'your_app_password_here'; // Replace with CustomizeHandler app password

// 📥 Get incoming data
$data = json_decode(file_get_contents('php://input'), true);
$email = filter_var(trim($data['email']), FILTER_SANITIZE_EMAIL);
$firstName = htmlspecialchars(trim($data['firstName']));
$lastName = htmlspecialchars(trim($data['lastName']));

// 🧾 CSV setup
$csvFile = 'loyalty.csv';
$exists = false;
$discountCode = '';

// 🔍 Check if already signed up
if (file_exists($csvFile)) {
  $rows = file($csvFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
  foreach ($rows as $row) {
    $fields = str_getcsv($row);
    if (strtolower($fields[0]) === strtolower($email)) {
      $exists = true;
      break;
    }
  }
}

if ($exists) {
  echo json_encode(['success' => false, 'message' => 'Already signed up']);
  exit;
}

// 🎁 Generate discount code
$discountCode = 'BUG10-' . strtoupper(substr($firstName, 0, 3)) . '-' . date('Y');

// 🗂️ Save to CSV
$signupDate = date('Y-m-d');
$stamps = 0;
$newRow = [$email, $firstName, $lastName, $stamps, $signupDate, $discountCode];
file_put_contents($csvFile, implode(',', $newRow) . PHP_EOL, FILE_APPEND);

// ✉️ Send welcome email with discount code
$mail = new PHPMailer(true);
try {
  $mail->isSMTP();
  $mail->Host = 'smtp.office365.com';
  $mail->SMTPAuth = true;
  $mail->Username = $smtpUser;
  $mail->Password = $smtpPass;
  $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
  $mail->Port = 587;

  $mail->setFrom($smtpUser, 'Crafted by Bug');
  $mail->addAddress($email);
  $mail->Subject = 'Welcome to the Loyalty Program!';
  $mail->Body = "Hi $firstName,\n\nThanks for joining Crafted by Bug’s loyalty program!\nHere’s your 10% off code: $discountCode\nUse it at checkout to save on your first order.\n\nWarm hugs,\nLydia";

  $mail->send();
} catch (Exception $e) {
  error_log("Loyalty email failed: " . $mail->ErrorInfo);
}

echo json_encode(['success' => true, 'code' => $discountCode]);
?>