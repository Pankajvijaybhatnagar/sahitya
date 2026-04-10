-- ================================================================
-- Geeta Sahitya Management System — MariaDB / MySQL Setup Script
-- Run this ONCE before starting the app.
-- ================================================================

CREATE DATABASE IF NOT EXISTS geeta_sahitya
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE geeta_sahitya;

CREATE TABLE IF NOT EXISTS users (
  id        VARCHAR(64)  PRIMARY KEY,
  name      VARCHAR(255) NOT NULL,
  email     VARCHAR(255) NOT NULL UNIQUE,
  password  VARCHAR(255) NOT NULL,
  role      VARCHAR(50)  NOT NULL DEFAULT 'admin',
  createdAt DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS items (
  id            VARCHAR(64)    PRIMARY KEY,
  name          VARCHAR(255)   NOT NULL,
  category      VARCHAR(100)   NOT NULL DEFAULT 'General',
  description   TEXT,
  purchasePrice DECIMAL(10,2)  NOT NULL DEFAULT 0,
  sellingPrice  DECIMAL(10,2)  NOT NULL DEFAULT 0,
  stock         INT            NOT NULL DEFAULT 0,
  issuedQty     INT            NOT NULL DEFAULT 0,
  language      VARCHAR(100)   DEFAULT '',
  author        VARCHAR(255)   DEFAULT '',
  createdAt     DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt     DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS issuances (
  id             VARCHAR(64)   PRIMARY KEY,
  receiptNo      VARCHAR(100)  NOT NULL UNIQUE,
  issuerName     VARCHAR(255)  NOT NULL,
  issuerPhone    VARCHAR(50)   NOT NULL,
  issuerEmail    VARCHAR(255)  DEFAULT '',
  issuerAddress  TEXT          NOT NULL,
  issuerIdType   VARCHAR(50)   NOT NULL DEFAULT 'Aadhar',
  issuerIdNo     VARCHAR(100)  DEFAULT '',
  itemId         VARCHAR(64)   NOT NULL,
  quantity       INT           NOT NULL DEFAULT 1,
  totalAmount    DECIMAL(10,2) NOT NULL DEFAULT 0,
  discountAmount DECIMAL(10,2) NOT NULL DEFAULT 0,
  paidAmount     DECIMAL(10,2) NOT NULL DEFAULT 0,
  status         VARCHAR(50)   NOT NULL DEFAULT 'issued',
  notes          TEXT          DEFAULT '',
  issuedDate     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  returnDate     DATETIME      NULL,
  returnedDate   DATETIME      NULL,
  createdAt      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (itemId) REFERENCES items(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SELECT 'Database setup complete!' AS status;
SHOW TABLES;
