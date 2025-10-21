<?php
// /contact/send.php

// ----- CONFIG -----
$TO_EMAIL   = "hello@countdown.example";     // <-- where messages should go
$FROM_EMAIL = "no-reply@countdown.example";  // <-- must be a domain you control
$SITE_NAME  = "Countdown";
// -------------------

header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
  http_response_code(405);
  echo json_encode(["ok" => false, "error" => "Method not allowed"]);
  exit;
}

function respond($ok, $msg, $status = 200) {
  http_response_code($status);
  echo json_encode(["ok" => $ok, "message" => $msg]);
  exit;
}

// Honeypot (spam trap)
$hp = isset($_POST["company"]) ? trim($_POST["company"]) : "";
if ($hp !== "") {
  respond(false, "Spam blocked.", 400);
}

// Sanitize inputs
$name    = isset($_POST["name"])    ? trim($_POST["name"])    : "";
$email   = isset($_POST["email"])   ? trim($_POST["email"])   : "";
$phone   = isset($_POST["phone"])   ? trim($_POST["phone"])   : "";
$topic   = isset($_POST["topic"])   ? trim($_POST["topic"])   : "";
$message = isset($_POST["message"]) ? trim($_POST["message"]) : "";

// Validate
if (strlen($name) < 2 || strlen($name) > 80) {
  respond(false, "Please enter your full name (2–80 chars).", 400);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
  respond(false, "Please enter a valid email address.", 400);
}
$allowed_topics = [
  "General enquiry", "Membership question", "Personal training",
  "Classes & schedule", "Billing & account", "Other"
];
if (!in_array($topic, $allowed_topics, true)) {
  respond(false, "Please choose a topic.", 400);
}
if (strlen($message) < 10 || strlen($message) > 1000) {
  respond(false, "Message must be 10–1000 characters.", 400);
}
// phone is optional; if present, allow digits, spaces and symbols
if ($phone !== "" && !preg_match('/^[0-9+()\-.\s]{7,}$/', $phone)) {
  respond(false, "Please enter a valid phone number.", 400);
}

// Build email
$subject = "New Contact • {$topic} — {$SITE_NAME}";
$lines = [
  "Name:    {$name}",
  "Email:   {$email}",
  "Phone:   " . ($phone !== "" ? $phone : "—"),
  "Topic:   {$topic}",
  "IP:      " . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'),
  "Agent:   " . ($_SERVER['HTTP_USER_AGENT'] ?? 'unknown'),
  "--------- Message ---------",
  $message
];
$body = implode("\r\n", $lines) . "\r\n";

$headers = [];
$headers[] = "MIME-Version: 1.0";
$headers[] = "Content-Type: text/plain; charset=UTF-8";
$headers[] = "From: {$SITE_NAME} <{$FROM_EMAIL}>";
$headers[] = "Reply-To: {$name} <{$email}>";
$headers[] = "X-Mailer: PHP/" . phpversion();

$sent = @mail($TO_EMAIL, $subject, $body, implode("\r\n", $headers));

if ($sent) {
  respond(true, "Thanks! Your message has been sent.");
} else {
  // Many hosts require authenticated SMTP; mail() can fail silently.
  respond(false, "We couldn't send your message right now. Please email {$TO_EMAIL} directly.", 500);
}
