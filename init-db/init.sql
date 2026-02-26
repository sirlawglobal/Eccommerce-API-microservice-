CREATE DATABASE IF NOT EXISTS chuks_auth;
CREATE DATABASE IF NOT EXISTS chuks_catalog;
CREATE DATABASE IF NOT EXISTS chuks_order;
CREATE DATABASE IF NOT EXISTS chuks_payment;

GRANT ALL PRIVILEGES ON chuks_auth.* TO 'user'@'%';
GRANT ALL PRIVILEGES ON chuks_catalog.* TO 'user'@'%';
GRANT ALL PRIVILEGES ON chuks_order.* TO 'user'@'%';
GRANT ALL PRIVILEGES ON chuks_payment.* TO 'user'@'%';
