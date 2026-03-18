-- Run this in Railway's PostgreSQL query console to set up your tables

-- Admin user table
CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  overview TEXT,
  category VARCHAR(50) NOT NULL, -- 'fintech', 'cyber', 'software'
  tags TEXT[],                   -- e.g. ARRAY['Go','TLV','EMV']
  highlights TEXT[],
  stack TEXT[],
  featured BOOLEAN DEFAULT false,
  published BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Blog posts table
CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  excerpt TEXT,
  content TEXT,                  -- HTML or Markdown content
  category VARCHAR(100),
  read_time INTEGER DEFAULT 5,   -- estimated minutes
  published BOOLEAN DEFAULT false,
  published_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Contact messages table
CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  company VARCHAR(255),
  email VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Auto-update updated_at on projects
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER posts_updated_at
  BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Seed initial projects (your real projects)
INSERT INTO projects (title, slug, description, overview, category, tags, highlights, stack, featured, sort_order)
VALUES
(
  'PAX A920 EMV L3 Certification — Fiserv',
  'pax-a920-emv-fiserv',
  'End-to-end L3 certification of the PAX A920 against Fiserv PTS North, covering Visa, Mastercard, Amex, and Discover.',
  'Led the end-to-end EMV L3 certification of the PAX A920 terminal against Fiserv''s PTS North host processor. This involved designing test case matrices, analysing APDU traces at the byte level, and resolving complex disputes around TVR (Tag 95) mismatches and Card ID Method (Block 19) formatting.',
  'fintech',
  ARRAY['EMV L3','TLV','APDU','PAX SDK','Fiserv PTS'],
  ARRAY[
    'Resolved TVR (Tag 95) cryptogram mismatch errors blocking Mastercard certification',
    'Navigated Card ID Method dispute with Fiserv, demonstrating parsing error was on processor side',
    'Configured AID priority to resolve Visa/Mastercard kernel conflicts',
    'Completed Amex, Discover/DPAS, Interac, JCB, and UnionPay test suites',
    'Managed device transition from PAX A920 (EOL) to PAX A800 mid-certification'
  ],
  ARRAY['EMV L3','TLV Parsing','APDU Analysis','PAX SDK','Fiserv PTS','ISO 7816'],
  true, 1
),
(
  'IDTech VP3350 EMV Certification — Bluefin',
  'idtech-vp3350-bluefin',
  'Certification of the IDTech VP3350 contactless reader including clssparam.xml configuration and Interac Flash test case resolution.',
  'Certified the IDTech VP3350 contactless reader for Bluefin, with focus on contactless payment flows and kernel parameter configuration for multi-network support.',
  'fintech',
  ARRAY['Contactless','Interac','XML Config','TLV'],
  ARRAY[
    'Configured clssparam.xml for Visa Contactless, Mastercard PayPass, and Interac Flash',
    'Resolved Interac contactless failures related to TTQ and CVM list configuration',
    'Collaborated with IDTech engineering on firmware kernel version alignment',
    'Documented all deviations for network approval submission'
  ],
  ARRAY['Contactless EMV','Interac Flash','Visa Contactless','XML Config','TLV','IDTech SDK'],
  true, 2
),
(
  'NovaGene Clinics — GDPR & ISO 27001 Assessment',
  'novagene-gdpr-iso27001',
  'Full data protection compliance assessment covering UK GDPR, HFEA requirements, and ISO/IEC 27001:2022 control gap analysis.',
  'A comprehensive compliance case study for NovaGene Fertility Clinics. Covered data protection obligations under UK GDPR, HFEA Code of Practice, and ISO/IEC 27001:2022 Annex A control mapping.',
  'cyber',
  ARRAY['UK GDPR','ISO 27001','HFEA','DPIA'],
  ARRAY[
    'Identified lawful basis and special category obligations under UK GDPR Articles 6 and 9',
    'Assessed HFEA Code of Practice requirements for fertility clinic data retention',
    'Mapped control gaps to ISO 27001:2022 Annex A domains',
    'Recommended DPIA framework, access control revisions, and staff training',
    'Produced board-level executive summary with risk-prioritised recommendations'
  ],
  ARRAY['UK GDPR','ISO 27001:2022','HFEA','DPIA','Risk Assessment'],
  false, 3
),
(
  'Oracle Fusion Finance — Risk Assessment',
  'oracle-fusion-risk',
  'Structured risk assessment of an Oracle Fusion Finance deployment. Aligned to NIST SP 800-30 and ISO 27005.',
  'Identified key threat vectors, control weaknesses, and residual risk across an Oracle Fusion Finance deployment using NIST SP 800-30 and ISO 27005 methodology.',
  'cyber',
  ARRAY['NIST','ISO 27005','Oracle Fusion','RBAC'],
  ARRAY[
    'Identified privilege escalation risk via misconfigured RBAC',
    'Assessed third-party integration risks across ERP connectors',
    'Calculated likelihood and impact ratings across 12 risk scenarios',
    'Proposed MFA enforcement, audit logging, and DLP policies',
    'Aligned findings to NIST Cybersecurity Framework core functions'
  ],
  ARRAY['NIST SP 800-30','ISO 27005','Oracle Fusion','RBAC','Risk Register','CSF'],
  false, 4
),
(
  'Card Validator Android App',
  'card-validator-android',
  'Android payment card validation app with Java frontend and Node.js/Express REST backend.',
  'A full-stack learning project to understand mobile payment app architecture — Android UI, REST API, and card validation logic end-to-end.',
  'software',
  ARRAY['Java','Android','Node.js','REST API'],
  ARRAY[
    'Implemented Luhn algorithm for card number validation',
    'Built Node.js/Express REST API with BIN lookup and network identification',
    'Integrated Retrofit HTTP client in Android',
    'Designed real-time card-entry UI with network detection',
    'Explored full mobile → API → backend pipeline'
  ],
  ARRAY['Java','Android','Retrofit','Node.js','Express','REST API','Luhn Algorithm'],
  false, 5
),
(
  'go-emv-learn — Payment SDK in Go',
  'go-emv-learn',
  'Open-source Go library for EMV data structures — TLV parsing, BER-TLV encoding, and payment SDK foundations.',
  'An ongoing personal project applying EMV certification knowledge programmatically. Building a Go library for TLV parsing, BER-TLV encoding, and tag dictionaries toward a full open-source payment SDK.',
  'software',
  ARRAY['Go','TLV','EMV Spec','Open Source'],
  ARRAY[
    'Implemented BER-TLV parser for constructed and primitive tags',
    'Building tag dictionary covering Visa, Mastercard, and Amex EMV tags',
    'Using as Go learning vehicle: interfaces, error handling, package structure',
    'Targeting use as APDU log analysis utility for certification work',
    'Repository public on GitHub under go-emv-learn'
  ],
  ARRAY['Go','TLV','BER-TLV','EMV Spec','GitHub','Open Source'],
  true, 6
);
