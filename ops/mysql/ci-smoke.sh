#!/usr/bin/env bash
set -euo pipefail
: "${TEST_MYSQL_PORT:?Set the port of the synthetic loopback MySQL test service}"
repo="$(cd "$(dirname "$0")/../.." && pwd)"
stage="$(mktemp -d)"
origin=http://127.0.0.1:18553
php_pid=
trap 'if [[ -n "$php_pid" ]]; then kill "$php_pid" 2>/dev/null || true; wait "$php_pid" || true; fi; rm -rf "$stage"' EXIT
umask 077
mkdir -p "$stage/public/api" "$stage/sessions"
cp "$repo/public/api/leads.php" "$repo/public/api/lead-notifier.php" "$stage/public/api/"
php -r '
    $config = [
        "dsn" => "mysql:host=127.0.0.1;port=".$argv[3].";dbname=synthetic_leads;charset=utf8mb4",
        "db_user" => "synthetic_test", "db_password" => "synthetic_test_password",
        "owner_email" => "owner@example.test",
        "owner_password_hash" => password_hash("fixture-not-a-real-password", PASSWORD_DEFAULT),
        "rate_key" => bin2hex(random_bytes(32)), "origin" => $argv[4], "accept_submissions" => true,
    ];
    $db = new PDO($config["dsn"], $config["db_user"], $config["db_password"], [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    $db->exec(file_get_contents($argv[2]));
    file_put_contents($argv[1], "<?php return ".var_export($config, true).";");
' "$stage/blorence-leads-config.php" "$repo/ops/mysql/schema.sql" "$TEST_MYSQL_PORT" "$origin"
cat > "$stage/source.csv" <<'CSV'
id,created_at,lead_status,name,email,phone_number,help_needed,investment,brand_name,brand_description,brand_link,message
00000000-0000-4000-a000-000000000001,2026-12-08 12:30:00.123456+05:30,qualified,Historical QA,test@example.test,9000000000,"[""Design""]",,Historical,,,"Tamil தமிழ், quoted
second line"
CSV
first="$(php "$repo/ops/mysql/import.php" "$stage/blorence-leads-config.php" "$stage/source.csv")"
repeat="$(php "$repo/ops/mysql/import.php" "$stage/blorence-leads-config.php" "$stage/source.csv")"
[[ "$first" == "Source IDs verified: 1; newly inserted: 1" ]]
[[ "$repeat" == "Source IDs verified: 1; newly inserted: 0" ]]
php -d "session.save_path=$stage/sessions" -S 127.0.0.1:18553 -t "$stage/public" > "$stage/php.log" 2>&1 &
php_pid=$!
curl --silent --show-error --fail --retry 10 --retry-connrefused "$origin/api/leads.php?action=session" >/dev/null
if ! LEADS_TEST_ORIGIN="$origin" node "$repo/ops/mysql/smoke.mjs"; then
  cat "$stage/php.log"
  exit 1
fi
