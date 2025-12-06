<?php
header('Content-Type: application/json');

$data = json_decode(file_get_contents('php://input'), true);
$email = filter_var(trim($data['email']), FILTER_SANITIZE_EMAIL);

// Simulate check — replace with real DB/email list lookup
$existingEmails = ['test@example.com', 'lyd@craftedbybug.com'];

$response = ['exists' => in_array(strtolower($email), $existingEmails)];
echo json_encode($response);