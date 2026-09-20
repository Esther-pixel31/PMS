--
-- PostgreSQL database dump
--

\restrict fWX0O7NdBXH3PxA896MtasFgyhaBkJZ8K4m29htlULHfd5UV1hVNB3uDwjH8kX6

-- Dumped from database version 16.13
-- Dumped by pg_dump version 16.13

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: depositstatus; Type: TYPE; Schema: public; Owner: pms_user
--

CREATE TYPE public.depositstatus AS ENUM (
    'held',
    'returned',
    'partially_returned',
    'withheld'
);


ALTER TYPE public.depositstatus OWNER TO pms_user;

--
-- Name: invoicestatus; Type: TYPE; Schema: public; Owner: pms_user
--

CREATE TYPE public.invoicestatus AS ENUM (
    'unpaid',
    'partially_paid',
    'paid',
    'overdue'
);


ALTER TYPE public.invoicestatus OWNER TO pms_user;

--
-- Name: leasestatus; Type: TYPE; Schema: public; Owner: pms_user
--

CREATE TYPE public.leasestatus AS ENUM (
    'active',
    'ended',
    'terminated',
    'notice_given'
);


ALTER TYPE public.leasestatus OWNER TO pms_user;

--
-- Name: paymentmethod; Type: TYPE; Schema: public; Owner: pms_user
--

CREATE TYPE public.paymentmethod AS ENUM (
    'cash',
    'bank_transfer',
    'mpesa',
    'card'
);


ALTER TYPE public.paymentmethod OWNER TO pms_user;

--
-- Name: reporttype; Type: TYPE; Schema: public; Owner: pms_user
--

CREATE TYPE public.reporttype AS ENUM (
    'property',
    'tenant'
);


ALTER TYPE public.reporttype OWNER TO pms_user;

--
-- Name: ticketpriority; Type: TYPE; Schema: public; Owner: pms_user
--

CREATE TYPE public.ticketpriority AS ENUM (
    'low',
    'medium',
    'high'
);


ALTER TYPE public.ticketpriority OWNER TO pms_user;

--
-- Name: ticketstatus; Type: TYPE; Schema: public; Owner: pms_user
--

CREATE TYPE public.ticketstatus AS ENUM (
    'open',
    'in_progress',
    'resolved',
    'closed'
);


ALTER TYPE public.ticketstatus OWNER TO pms_user;

--
-- Name: unitstatus; Type: TYPE; Schema: public; Owner: pms_user
--

CREATE TYPE public.unitstatus AS ENUM (
    'vacant',
    'occupied',
    'under_maintenance'
);


ALTER TYPE public.unitstatus OWNER TO pms_user;

--
-- Name: unittype; Type: TYPE; Schema: public; Owner: pms_user
--

CREATE TYPE public.unittype AS ENUM (
    'bedsitter',
    'studio',
    'one_bedroom',
    'two_bedroom',
    'three_bedroom',
    'four_plus_bedroom'
);


ALTER TYPE public.unittype OWNER TO pms_user;

--
-- Name: userrole; Type: TYPE; Schema: public; Owner: pms_user
--

CREATE TYPE public.userrole AS ENUM (
    'admin',
    'manager',
    'staff',
    'landlord',
    'tenant'
);


ALTER TYPE public.userrole OWNER TO pms_user;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: activity_logs; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.activity_logs (
    organization_id uuid,
    actor_email character varying,
    action character varying NOT NULL,
    description character varying NOT NULL,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.activity_logs OWNER TO pms_user;

--
-- Name: alembic_version; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.alembic_version (
    version_num character varying(32) NOT NULL
);


ALTER TABLE public.alembic_version OWNER TO pms_user;

--
-- Name: electricity_readings; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.electricity_readings (
    unit_id uuid NOT NULL,
    reading_date date NOT NULL,
    previous_reading numeric(10,2) NOT NULL,
    current_reading numeric(10,2) NOT NULL,
    rate_per_unit numeric(10,2) NOT NULL,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.electricity_readings OWNER TO pms_user;

--
-- Name: expenses; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.expenses (
    property_id uuid NOT NULL,
    expense_date date NOT NULL,
    category character varying NOT NULL,
    amount numeric(12,2) NOT NULL,
    description character varying,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    organization_id uuid NOT NULL
);


ALTER TABLE public.expenses OWNER TO pms_user;

--
-- Name: generated_reports; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.generated_reports (
    report_type public.reporttype NOT NULL,
    subject_id uuid NOT NULL,
    subject_name character varying NOT NULL,
    period_start date NOT NULL,
    period_end date NOT NULL,
    file_path character varying NOT NULL,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    organization_id uuid NOT NULL
);


ALTER TABLE public.generated_reports OWNER TO pms_user;

--
-- Name: invoices; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.invoices (
    lease_id uuid NOT NULL,
    invoice_number character varying NOT NULL,
    water_reading_id uuid,
    billing_period_start date NOT NULL,
    billing_period_end date NOT NULL,
    due_date date NOT NULL,
    rent_amount numeric(12,2) NOT NULL,
    garbage_amount numeric(12,2) NOT NULL,
    water_amount numeric(12,2) NOT NULL,
    other_charges numeric(12,2) NOT NULL,
    carried_balance numeric(12,2) NOT NULL,
    amount_paid numeric(12,2) NOT NULL,
    status public.invoicestatus NOT NULL,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    electricity_reading_id uuid,
    electricity_amount numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    parking_amount numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    security_amount numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    internet_amount numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    other_recurring_amount numeric(12,2) DEFAULT '0'::numeric NOT NULL
);


ALTER TABLE public.invoices OWNER TO pms_user;

--
-- Name: lease_documents; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.lease_documents (
    lease_id uuid NOT NULL,
    file_name character varying NOT NULL,
    file_path character varying NOT NULL,
    document_type character varying,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.lease_documents OWNER TO pms_user;

--
-- Name: leases; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.leases (
    id uuid NOT NULL,
    unit_id uuid NOT NULL,
    tenant_id uuid NOT NULL,
    start_date date NOT NULL,
    end_date date,
    deposit_amount numeric(12,2),
    status public.leasestatus NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    notice_given_date date,
    planned_move_out_date date,
    deposit_status public.depositstatus DEFAULT 'held'::public.depositstatus NOT NULL,
    deposit_returned_amount numeric(12,2),
    inspection_notes text,
    opening_balance numeric(12,2) DEFAULT '0'::numeric NOT NULL
);


ALTER TABLE public.leases OWNER TO pms_user;

--
-- Name: locations; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.locations (
    location_name character varying NOT NULL,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    organization_id uuid NOT NULL
);


ALTER TABLE public.locations OWNER TO pms_user;

--
-- Name: mpesa_transactions; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.mpesa_transactions (
    organization_id uuid NOT NULL,
    checkout_request_id character varying NOT NULL,
    status character varying NOT NULL,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.mpesa_transactions OWNER TO pms_user;

--
-- Name: notifications; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.notifications (
    organization_id uuid NOT NULL,
    title character varying NOT NULL,
    message text NOT NULL,
    link character varying,
    is_read boolean NOT NULL,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.notifications OWNER TO pms_user;

--
-- Name: organizations; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.organizations (
    name character varying NOT NULL,
    address character varying,
    phone character varying,
    email character varying,
    logo_url character varying,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    tax_entity_type character varying,
    tax_rate_percent numeric(5,2),
    subscription_plan character varying DEFAULT 'free'::character varying NOT NULL,
    subscription_status character varying DEFAULT 'trial'::character varying NOT NULL,
    trial_invoice_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public.organizations OWNER TO pms_user;

--
-- Name: payments; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.payments (
    invoice_id uuid NOT NULL,
    lease_id uuid NOT NULL,
    amount numeric(12,2) NOT NULL,
    payment_date date NOT NULL,
    method public.paymentmethod NOT NULL,
    reference character varying,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.payments OWNER TO pms_user;

--
-- Name: platform_payments; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.platform_payments (
    organization_id uuid NOT NULL,
    amount numeric(12,2) NOT NULL,
    payment_date date NOT NULL,
    plan character varying NOT NULL,
    method character varying,
    reference character varying,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.platform_payments OWNER TO pms_user;

--
-- Name: platform_settings; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.platform_settings (
    key character varying NOT NULL,
    value character varying,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.platform_settings OWNER TO pms_user;

--
-- Name: properties; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.properties (
    location_id uuid NOT NULL,
    name character varying NOT NULL,
    number_of_rooms integer NOT NULL,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    organization_id uuid NOT NULL,
    water_rate_per_unit numeric(10,2) DEFAULT '130'::numeric NOT NULL
);


ALTER TABLE public.properties OWNER TO pms_user;

--
-- Name: support_ticket_replies; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.support_ticket_replies (
    ticket_id uuid NOT NULL,
    author_email character varying NOT NULL,
    is_admin_reply boolean NOT NULL,
    message text NOT NULL,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.support_ticket_replies OWNER TO pms_user;

--
-- Name: support_tickets; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.support_tickets (
    organization_id uuid NOT NULL,
    submitted_by_email character varying NOT NULL,
    subject character varying NOT NULL,
    description text NOT NULL,
    status public.ticketstatus NOT NULL,
    priority public.ticketpriority NOT NULL,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.support_tickets OWNER TO pms_user;

--
-- Name: tenants; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.tenants (
    full_name character varying NOT NULL,
    email character varying,
    phone character varying,
    id_number character varying,
    profession character varying,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    organization_id uuid NOT NULL,
    is_archived boolean DEFAULT false NOT NULL
);


ALTER TABLE public.tenants OWNER TO pms_user;

--
-- Name: units; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.units (
    property_id uuid NOT NULL,
    house_number character varying NOT NULL,
    rent numeric(12,2) NOT NULL,
    status public.unitstatus NOT NULL,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    garbage_fee numeric(12,2) NOT NULL,
    deposit_amount numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    penalty_fee_per_day numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    parking_fee numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    security_fee numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    internet_fee numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    other_recurring_fee numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    other_recurring_description character varying,
    unit_type public.unittype,
    penalty_grace_days integer DEFAULT 0 NOT NULL
);


ALTER TABLE public.units OWNER TO pms_user;

--
-- Name: users; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.users (
    email character varying NOT NULL,
    hashed_password character varying,
    full_name character varying NOT NULL,
    role public.userrole NOT NULL,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    organization_id uuid NOT NULL,
    is_platform_admin boolean DEFAULT false NOT NULL,
    google_id character varying,
    has_completed_onboarding boolean DEFAULT false NOT NULL,
    otp_code character varying,
    otp_expires_at timestamp with time zone,
    totp_secret character varying,
    totp_enabled boolean DEFAULT false NOT NULL,
    phone character varying,
    phone_verified boolean DEFAULT false NOT NULL,
    phone_otp_code character varying,
    phone_otp_expires_at timestamp with time zone
);


ALTER TABLE public.users OWNER TO pms_user;

--
-- Name: water_readings; Type: TABLE; Schema: public; Owner: pms_user
--

CREATE TABLE public.water_readings (
    unit_id uuid NOT NULL,
    reading_date date NOT NULL,
    previous_reading numeric(10,2) NOT NULL,
    current_reading numeric(10,2) NOT NULL,
    rate_per_unit numeric(10,2) NOT NULL,
    id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.water_readings OWNER TO pms_user;

--
-- Data for Name: activity_logs; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.activity_logs (organization_id, actor_email, action, description, id, created_at, updated_at) FROM stdin;
0e55310e-f53f-48fe-92eb-3b630e578c63	Admin@nyumbanihomes.com	company_suspended	Suspended Karibu Nyumbani	d734ee1b-59f4-4c8e-a875-83ed5c5ce65e	2026-08-16 18:03:09.761159+00	2026-08-16 18:03:09.761159+00
0e55310e-f53f-48fe-92eb-3b630e578c63	Admin@nyumbanihomes.com	company_reactivated	Reactivated Karibu Nyumbani	f27abddc-90f1-443f-b3ce-560121615efa	2026-08-16 18:03:44.352403+00	2026-08-16 18:03:44.352403+00
0e55310e-f53f-48fe-92eb-3b630e578c63	Admin@nyumbanihomes.com	subscription_changed	Karibu Nyumbani -> business/active	70f1ef45-2b77-4e9f-98f9-40d9f9016620	2026-08-16 18:11:39.185744+00	2026-08-16 18:11:39.185744+00
\.


--
-- Data for Name: alembic_version; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.alembic_version (version_num) FROM stdin;
9087471a46ab
\.


--
-- Data for Name: electricity_readings; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.electricity_readings (unit_id, reading_date, previous_reading, current_reading, rate_per_unit, id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: expenses; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.expenses (property_id, expense_date, category, amount, description, id, created_at, updated_at, organization_id) FROM stdin;
\.


--
-- Data for Name: generated_reports; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.generated_reports (report_type, subject_id, subject_name, period_start, period_end, file_path, id, created_at, updated_at, organization_id) FROM stdin;
property	d1efec31-a9d9-4959-8052-8c1a116988a4	EBI	2026-01-01	2026-08-08	/app/app/core/../generated_reports/31533097-05cc-468a-a707-995e99420bc5.pdf	a23bf482-6c4b-4dca-a0ca-5e244cf05142	2026-08-08 20:41:22.48837+00	2026-08-08 20:41:22.48837+00	8336bafe-e6b6-4458-a09b-27b95023a438
tenant	ab7e3f37-cf8f-49a1-b3b9-aa706d3ba1ce	Raphael Mutua	2026-01-01	2026-08-08	/app/app/core/../generated_reports/2b926260-d121-4c11-b317-85cd854f591f.pdf	44952250-a484-4156-b822-a934f0769114	2026-08-08 20:42:21.022718+00	2026-08-08 20:42:21.022718+00	8336bafe-e6b6-4458-a09b-27b95023a438
property	d1efec31-a9d9-4959-8052-8c1a116988a4	EBI	2026-01-01	2026-08-20	/app/app/core/../generated_reports/3128aa24-236b-4de2-b7ed-2471b1c94f53.pdf	d1e5c3d1-81ae-49b4-b359-36158e1fc0f0	2026-08-20 19:19:55.449167+00	2026-08-20 19:19:55.449167+00	8336bafe-e6b6-4458-a09b-27b95023a438
property	a31449b1-9f41-4f2f-8ec0-7bee15da6811	Santon	2026-01-01	2026-09-03	/app/app/core/../generated_reports/196fb97b-62bd-4a66-ad15-b5edfd28b82a.pdf	bbcc3c1e-349e-4b73-bd53-b88a50fec204	2026-09-03 10:57:21.717303+00	2026-09-03 10:57:21.717303+00	8336bafe-e6b6-4458-a09b-27b95023a438
property	a31449b1-9f41-4f2f-8ec0-7bee15da6811	Santon	2026-01-01	2026-09-03	/app/app/core/../generated_reports/7a828269-d7b4-4505-82bc-7ac0f20546da.pdf	3eeeb1c3-94c0-4a24-8ea2-5336a14f2686	2026-09-03 11:07:02.806319+00	2026-09-03 11:07:02.806319+00	8336bafe-e6b6-4458-a09b-27b95023a438
property	a31449b1-9f41-4f2f-8ec0-7bee15da6811	Santon	2026-01-01	2026-09-03	/app/app/core/../generated_reports/b6e6870a-83d9-472c-b6e9-75636e0e209f.pdf	1da7fc8f-4705-475b-8c6b-4e63e04f1f43	2026-09-03 11:09:25.99419+00	2026-09-03 11:09:25.99419+00	8336bafe-e6b6-4458-a09b-27b95023a438
property	a31449b1-9f41-4f2f-8ec0-7bee15da6811	Santon	2026-01-01	2026-09-03	/app/app/core/../generated_reports/66a86e50-33b5-4f9a-b852-c30bf687c1e1.pdf	e9a0109e-4e4a-4d73-b670-aa570679ace1	2026-09-03 11:15:07.517857+00	2026-09-03 11:15:07.517857+00	8336bafe-e6b6-4458-a09b-27b95023a438
property	a31449b1-9f41-4f2f-8ec0-7bee15da6811	Santon	2026-01-01	2026-09-03	/app/app/core/../generated_reports/475f9f8a-abe4-416f-90d5-07bac7cc8119.pdf	ca5cc81e-1b73-4856-9c2a-9c7c7d0e2bf1	2026-09-03 11:20:36.57046+00	2026-09-03 11:20:36.57046+00	8336bafe-e6b6-4458-a09b-27b95023a438
property	a31449b1-9f41-4f2f-8ec0-7bee15da6811	Santon	2026-01-01	2026-09-03	/app/app/core/../generated_reports/536dc0eb-18c8-4c2d-bd72-9a71f5bc8d2c.pdf	f009cbdd-c1a9-4260-92b5-86ee115893c0	2026-09-03 11:23:15.247339+00	2026-09-03 11:23:15.247339+00	8336bafe-e6b6-4458-a09b-27b95023a438
property	a31449b1-9f41-4f2f-8ec0-7bee15da6811	Santon	2026-01-01	2026-09-03	/app/app/core/../generated_reports/b743da20-bbf3-46e7-95bc-8933c1a73cce.pdf	8c19755c-35aa-470f-b645-747b3888fd05	2026-09-03 11:31:35.747697+00	2026-09-03 11:31:35.747697+00	8336bafe-e6b6-4458-a09b-27b95023a438
tenant	673c7090-91ab-460c-ba27-d4da3a4cdcfa	Vincent Olagu	2026-01-01	2026-09-03	/app/app/core/../generated_reports/7a1b15a7-c7ab-49e6-a64d-824263fb67c5.pdf	bdbbfa50-8fa8-4265-aa01-eceaee17982d	2026-09-03 11:35:05.80654+00	2026-09-03 11:35:05.80654+00	8336bafe-e6b6-4458-a09b-27b95023a438
property	a31449b1-9f41-4f2f-8ec0-7bee15da6811	Santon	2026-01-01	2026-09-03	/app/app/core/../generated_reports/02db1ab8-3d8d-41f9-9ee2-456ddaac71d9.pdf	210dddda-be0f-49fe-8cdb-b2d2de636faf	2026-09-03 11:35:40.300137+00	2026-09-03 11:35:40.300137+00	8336bafe-e6b6-4458-a09b-27b95023a438
property	a31449b1-9f41-4f2f-8ec0-7bee15da6811	Santon	2026-01-01	2026-09-03	/app/app/core/../generated_reports/5d9be073-7787-4e26-9fcd-c92179d33cc1.pdf	4e985224-1646-498f-b299-c6d3f539f778	2026-09-03 11:42:42.207574+00	2026-09-03 11:42:42.207574+00	8336bafe-e6b6-4458-a09b-27b95023a438
\.


--
-- Data for Name: invoices; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.invoices (lease_id, invoice_number, water_reading_id, billing_period_start, billing_period_end, due_date, rent_amount, garbage_amount, water_amount, other_charges, carried_balance, amount_paid, status, id, created_at, updated_at, electricity_reading_id, electricity_amount, parking_amount, security_amount, internet_amount, other_recurring_amount) FROM stdin;
370f1f79-1d11-4828-8b58-8e91c4a57940	INV202607310001	7d4c3e7a-43f0-4463-9229-bf8c13359489	2026-07-01	2026-07-31	2026-08-07	10000.00	200.00	1040.00	0.00	0.00	11500.00	paid	d9d3e19b-3a00-4b87-ad48-8aedbecebeab	2026-08-07 12:08:31.978373+00	2026-08-08 20:32:33.660258+00	\N	0.00	0.00	0.00	0.00	0.00
a74e9df6-8cac-4663-a009-17179f726723	INV202608080001	5878a1dd-d4be-4c80-b7bb-3fa86fdb9aaa	2026-08-08	2026-08-31	2026-08-31	15000.00	0.00	650.00	0.00	0.00	16000.00	paid	2d276423-d3b2-4455-b514-4234aa55cba6	2026-08-08 20:47:33.982225+00	2026-09-03 10:54:51.682087+00	\N	0.00	0.00	0.00	0.00	0.00
38830e63-991a-4f4e-9f61-3ad3c4af312c	INV202609030001	7d4c3e7a-43f0-4463-9229-bf8c13359489	2026-09-03	2026-09-30	2026-09-30	10000.00	300.00	1040.00	0.00	1500.00	10000.00	partially_paid	95a0fd2b-3548-40e4-b04c-8c3a2c27e2a8	2026-09-03 09:03:45.537382+00	2026-09-03 12:14:55.19151+00	\N	0.00	0.00	0.00	0.00	0.00
\.


--
-- Data for Name: lease_documents; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.lease_documents (lease_id, file_name, file_path, document_type, id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: leases; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.leases (id, unit_id, tenant_id, start_date, end_date, deposit_amount, status, created_at, updated_at, notice_given_date, planned_move_out_date, deposit_status, deposit_returned_amount, inspection_notes, opening_balance) FROM stdin;
370f1f79-1d11-4828-8b58-8e91c4a57940	0ca483eb-54ce-4a68-b6ac-231e81a47f53	673c7090-91ab-460c-ba27-d4da3a4cdcfa	2026-07-01	2026-08-08	10000.00	ended	2026-08-07 12:08:31.978373+00	2026-08-08 17:31:35.309603+00	\N	\N	held	\N	\N	0.00
0852b7f6-3959-4572-b131-bce4e30aa584	3d921962-4a07-4ad4-b930-a01b56147d9d	673c7090-91ab-460c-ba27-d4da3a4cdcfa	2026-08-08	2026-08-08	\N	ended	2026-08-08 17:32:01.262025+00	2026-08-08 18:13:16.609715+00	\N	\N	held	\N	\N	0.00
a74e9df6-8cac-4663-a009-17179f726723	12540fc2-840b-461c-9c98-f9efde99b661	ab7e3f37-cf8f-49a1-b3b9-aa706d3ba1ce	2026-07-07	2026-09-03	\N	ended	2026-08-07 15:39:01.754185+00	2026-09-03 08:55:35.922321+00	\N	\N	returned	2000.00	No house damages	0.00
38830e63-991a-4f4e-9f61-3ad3c4af312c	0ca483eb-54ce-4a68-b6ac-231e81a47f53	30f5195e-1080-4e33-8d7d-d6a931a90540	2026-09-03	\N	2000.00	active	2026-09-03 09:01:41.101381+00	2026-09-03 09:01:41.101381+00	\N	\N	held	\N	\N	1500.00
8e476f54-0127-4cdd-8e62-8a84c607f52f	012d73a8-73bd-487c-9219-aad880ce8847	6a778e10-3a35-48aa-a886-9044c031b162	2021-06-15	\N	2000.00	active	2026-09-20 17:29:32.279861+00	2026-09-20 17:29:32.279861+00	\N	\N	held	\N	\N	2500.00
\.


--
-- Data for Name: locations; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.locations (location_name, id, created_at, updated_at, organization_id) FROM stdin;
Nairobi	74cb71a5-0263-4c08-8052-ef7a14970522	2026-08-07 12:08:31.978373+00	2026-08-07 12:08:31.978373+00	8336bafe-e6b6-4458-a09b-27b95023a438
Kariobangi	fd1ec1ea-677e-4913-9ad6-c2dbe2b29b4a	2026-08-08 20:50:53.180586+00	2026-08-08 20:50:53.180586+00	8336bafe-e6b6-4458-a09b-27b95023a438
Nairobi	339f23dd-0ad2-47ed-8802-4b073d129671	2026-09-20 17:26:07.552816+00	2026-09-20 17:26:07.552816+00	d6236800-f7da-42d1-9174-3981ab7e1fc2
\.


--
-- Data for Name: mpesa_transactions; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.mpesa_transactions (organization_id, checkout_request_id, status, id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.notifications (organization_id, title, message, link, is_read, id, created_at, updated_at) FROM stdin;
8336bafe-e6b6-4458-a09b-27b95023a438	Payment Received	KES 10,000.00 received from Esther Wanza Mutua	/payments	t	70065ae6-91d0-4a88-a40f-a6ac5cf4f298	2026-09-03 12:14:55.232307+00	2026-09-03 12:15:04.058902+00
\.


--
-- Data for Name: organizations; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.organizations (name, address, phone, email, logo_url, id, created_at, updated_at, tax_entity_type, tax_rate_percent, subscription_plan, subscription_status, trial_invoice_count) FROM stdin;
Kilimani Homes	Nairobi, Kenya	+25474077975	Estherwanza32@gmail.com	\N	8336bafe-e6b6-4458-a09b-27b95023a438	2026-08-07 12:08:31.978373+00	2026-08-13 20:23:13.345638+00	individual	7.50	free	trial	0
Nyumbani System	\N	\N	\N	\N	b016bca4-95ae-42c0-aa93-6a86698b0c86	2026-08-14 14:13:57.017114+00	2026-08-14 14:13:57.017114+00	\N	\N	free	trial	0
Karibu Nyumbani	\N	\N	\N	\N	0e55310e-f53f-48fe-92eb-3b630e578c63	2026-08-08 21:28:29.947128+00	2026-08-16 18:11:39.168347+00	\N	\N	business	active	0
ESTHER MUTUA's Organization	\N	\N	\N	\N	6e13f932-31e9-4af4-a34a-d24241d11e13	2026-08-21 20:33:00.898673+00	2026-08-21 20:33:00.898673+00	\N	\N	free	trial	0
Valtra Ventures's Organization	\N	\N	\N	\N	48af3d8f-c12d-41d4-bd10-e0a185d452dd	2026-09-15 18:10:43.759261+00	2026-09-15 18:10:43.759261+00	\N	\N	free	trial	0
Esther Mutua's Organization	Kahawa Sukari	+254746931222	Estherwmmutua@gmail.com	\N	d6236800-f7da-42d1-9174-3981ab7e1fc2	2026-09-03 21:21:44.027144+00	2026-09-20 17:25:46.537124+00	individual	7.50	free	trial	0
\.


--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.payments (invoice_id, lease_id, amount, payment_date, method, reference, id, created_at, updated_at) FROM stdin;
d9d3e19b-3a00-4b87-ad48-8aedbecebeab	370f1f79-1d11-4828-8b58-8e91c4a57940	8000.00	2026-08-03	mpesa	QK7X8Y9Z1A	dc1596a3-d55f-4644-b0f6-58d3844914fd	2026-08-07 12:08:31.978373+00	2026-08-07 12:08:31.978373+00
d9d3e19b-3a00-4b87-ad48-8aedbecebeab	370f1f79-1d11-4828-8b58-8e91c4a57940	3500.00	2026-08-08	mpesa	uxm4gls4	abec6f23-98fa-479b-b3d9-b7ad71535c4a	2026-08-08 20:32:33.660258+00	2026-08-08 20:32:33.660258+00
2d276423-d3b2-4455-b514-4234aa55cba6	a74e9df6-8cac-4663-a009-17179f726723	10000.00	2026-09-03	mpesa	UDR1GREG4	8eb3e1b0-e16c-44bb-a095-68ee7536ca6c	2026-09-03 09:40:37.931441+00	2026-09-03 09:40:37.931441+00
2d276423-d3b2-4455-b514-4234aa55cba6	a74e9df6-8cac-4663-a009-17179f726723	6000.00	2026-09-03	bank_transfer	HYTED4SERD	bbae5fb5-1519-4a2c-aad4-ce35b6e095e8	2026-09-03 10:54:51.682087+00	2026-09-03 10:54:51.682087+00
95a0fd2b-3548-40e4-b04c-8c3a2c27e2a8	38830e63-991a-4f4e-9f61-3ad3c4af312c	10000.00	2026-09-03	cash	\N	ddcd44ec-39cb-464f-b98b-0f4b26544aeb	2026-09-03 12:14:55.19151+00	2026-09-03 12:14:55.19151+00
\.


--
-- Data for Name: platform_payments; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.platform_payments (organization_id, amount, payment_date, plan, method, reference, id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: platform_settings; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.platform_settings (key, value, id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: properties; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.properties (location_id, name, number_of_rooms, id, created_at, updated_at, organization_id, water_rate_per_unit) FROM stdin;
74cb71a5-0263-4c08-8052-ef7a14970522	EBI	15	d1efec31-a9d9-4959-8052-8c1a116988a4	2026-08-07 15:05:26.089897+00	2026-08-07 15:05:26.089897+00	8336bafe-e6b6-4458-a09b-27b95023a438	130.00
74cb71a5-0263-4c08-8052-ef7a14970522	Santon	11	a31449b1-9f41-4f2f-8ec0-7bee15da6811	2026-08-07 12:08:31.978373+00	2026-09-01 08:15:18.734794+00	8336bafe-e6b6-4458-a09b-27b95023a438	130.00
74cb71a5-0263-4c08-8052-ef7a14970522	Githurai	22	7df16021-c23e-44c9-97d3-02daf82227c5	2026-09-03 12:13:08.376956+00	2026-09-03 12:13:08.376956+00	8336bafe-e6b6-4458-a09b-27b95023a438	240.00
339f23dd-0ad2-47ed-8802-4b073d129671	Santon	19	4659a4ef-03ab-4de2-97b0-b96c40c4f42c	2026-09-20 17:26:27.019899+00	2026-09-20 17:26:27.019899+00	d6236800-f7da-42d1-9174-3981ab7e1fc2	150.00
\.


--
-- Data for Name: support_ticket_replies; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.support_ticket_replies (ticket_id, author_email, is_admin_reply, message, id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: support_tickets; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.support_tickets (organization_id, submitted_by_email, subject, description, status, priority, id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: tenants; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.tenants (full_name, email, phone, id_number, profession, id, created_at, updated_at, organization_id, is_archived) FROM stdin;
Vincent Olagu	vincent.olagu@example.com	0712345678	12345678	Teacher	673c7090-91ab-460c-ba27-d4da3a4cdcfa	2026-08-07 12:08:31.978373+00	2026-08-07 12:08:31.978373+00	8336bafe-e6b6-4458-a09b-27b95023a438	f
Raphael Mutua	raphael.mutua@outlook.com	0723871692	25463984	Accountant	ab7e3f37-cf8f-49a1-b3b9-aa706d3ba1ce	2026-08-07 15:39:01.651106+00	2026-09-03 08:55:43.896814+00	8336bafe-e6b6-4458-a09b-27b95023a438	t
Esther Wanza Mutua	Estherwmmutua@gmail.com	0746931222	37761285	Software developer	30f5195e-1080-4e33-8d7d-d6a931a90540	2026-09-03 09:01:41.062692+00	2026-09-03 09:01:41.062692+00	8336bafe-e6b6-4458-a09b-27b95023a438	f
Esther Mutua	Estherwanza32@gmail.com	0746931222	37761285	Developer	6a778e10-3a35-48aa-a886-9044c031b162	2026-09-20 17:29:32.240113+00	2026-09-20 17:29:32.240113+00	d6236800-f7da-42d1-9174-3981ab7e1fc2	f
\.


--
-- Data for Name: units; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.units (property_id, house_number, rent, status, id, created_at, updated_at, garbage_fee, deposit_amount, penalty_fee_per_day, parking_fee, security_fee, internet_fee, other_recurring_fee, other_recurring_description, unit_type, penalty_grace_days) FROM stdin;
d1efec31-a9d9-4959-8052-8c1a116988a4	3	15000.00	vacant	afe0edb6-847f-494e-8f4d-f22520253d02	2026-08-07 15:29:38.380151+00	2026-08-07 15:29:38.380151+00	0.00	0.00	0.00	0.00	0.00	0.00	0.00	\N	\N	0
a31449b1-9f41-4f2f-8ec0-7bee15da6811	2	12000.00	vacant	3d921962-4a07-4ad4-b930-a01b56147d9d	2026-08-07 15:15:24.020526+00	2026-08-08 18:13:16.609715+00	0.00	0.00	0.00	0.00	0.00	0.00	0.00	\N	\N	0
d1efec31-a9d9-4959-8052-8c1a116988a4	1	15000.00	vacant	12540fc2-840b-461c-9c98-f9efde99b661	2026-08-07 15:09:17.648963+00	2026-09-03 08:55:35.922321+00	0.00	0.00	0.00	0.00	0.00	0.00	0.00	\N	\N	0
a31449b1-9f41-4f2f-8ec0-7bee15da6811	1A	10000.00	occupied	0ca483eb-54ce-4a68-b6ac-231e81a47f53	2026-08-07 12:08:31.978373+00	2026-09-03 09:01:41.124517+00	300.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	\N	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	2	12000.00	vacant	a1f125ff-8a94-4ba4-8cfb-460a371a0db2	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	3	12000.00	vacant	55f7c0b9-b8a9-4992-b91d-a24c38e7586e	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	4	12000.00	vacant	60de2687-8d22-4386-afe2-0f9ef76db501	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	5	12000.00	vacant	ef1f1b4e-e497-42b9-b551-1fd6b741d170	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	6	12000.00	vacant	140dff4f-0b45-4d1f-8f24-5bff5337f7b3	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	7	12000.00	vacant	89a3b6d1-9339-468d-b3ec-abd334894910	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	8	12000.00	vacant	c6a6f3ba-e54f-47d1-b01c-5fae3ea0e21f	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	9	12000.00	vacant	d7fb9169-1703-483f-beac-c1db478035df	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	10	12000.00	vacant	12715a13-335a-42dc-a29d-31069ac6507d	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	11	12000.00	vacant	e43a2305-95e4-4a3d-acb3-1e58cffe438f	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	12	12000.00	vacant	626778be-7531-4238-841c-a3bb0820035f	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	13	12000.00	vacant	1c2ee39c-b13c-430c-99ab-cbf41685b205	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	14	12000.00	vacant	b8058734-ef03-4f00-bf8f-fcea0928beb8	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	15	12000.00	vacant	f91a8e64-39ec-49ff-b2f5-fda102f29bdf	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	16	12000.00	vacant	d6b21841-a0cf-4bb0-b60c-095542a93654	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	17	12000.00	vacant	9ae09251-4ee9-402c-aad3-ecae1229b0db	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	18	12000.00	vacant	f9b55488-2ca6-4824-8ba3-4b4acf28aea5	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	19	12000.00	vacant	43bc8696-ab23-4bee-bc3b-7184349153ca	2026-09-20 17:28:08.496103+00	2026-09-20 17:28:08.496103+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
4659a4ef-03ab-4de2-97b0-b96c40c4f42c	1	12000.00	occupied	012d73a8-73bd-487c-9219-aad880ce8847	2026-09-20 17:28:08.496103+00	2026-09-20 17:29:32.307302+00	0.00	2000.00	0.00	0.00	0.00	0.00	0.00	\N	one_bedroom	0
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.users (email, hashed_password, full_name, role, id, created_at, updated_at, organization_id, is_platform_admin, google_id, has_completed_onboarding, otp_code, otp_expires_at, totp_secret, totp_enabled, phone, phone_verified, phone_otp_code, phone_otp_expires_at) FROM stdin;
admin@nyumbanihomes.co.ke	$2b$12$F.ZoPag0q07ji.7YUcW55.PcvAf3EQV0ilBEvbPhVp6x8swVCpIF2	Administrator	landlord	2e29e8e7-33bf-4577-83c7-f0ee6f9aacf5	2026-08-14 14:13:57.017114+00	2026-09-16 11:00:17.094326+00	b016bca4-95ae-42c0-aa93-6a86698b0c86	t	\N	t	\N	\N	KZBTHSM6K2BMVYXDGKTEIPZ6ETLRPNB5	t	0740777975	t	\N	\N
estherwanza32@gmail.com	\N	ESTHER MUTUA	landlord	11c84e45-867e-4226-be76-05e6244ccb15	2026-08-21 20:33:00.898673+00	2026-09-19 19:01:07.723765+00	6e13f932-31e9-4af4-a34a-d24241d11e13	f	109647648135044284070	t	\N	\N	\N	f	\N	f	\N	\N
estherwmmutua@gmail.com	\N	Esther Mutua	landlord	8bf922a3-f66a-4173-8f48-a23bc4b90954	2026-09-03 21:21:44.027144+00	2026-09-20 17:25:21.140435+00	d6236800-f7da-42d1-9174-3981ab7e1fc2	f	110680146392089624390	t	\N	\N	\N	f	\N	f	\N	\N
margaret@nyumbani.com	$2b$12$mRyi1Bub/.w3egM.2TjpdOqzeC82XSY1yH/q0bcodgG6KeXpfQ.Zi	Margaret	landlord	cc36b9cc-f5f1-4eac-b405-6885b4591cf3	2026-08-08 21:28:29.947128+00	2026-08-08 21:28:29.947128+00	0e55310e-f53f-48fe-92eb-3b630e578c63	f	\N	f	\N	\N	\N	f	\N	f	\N	\N
esther@nyumbani.com	$2b$12$mSZiq/PXahzsGwjm13fmYeLQcETr7Dx/b0MfmgviWVAUXS2xuckCW	Esther Mutua	landlord	f629edf2-a33a-439c-b230-121ade463094	2026-08-07 12:08:31.978373+00	2026-09-15 18:02:49.775423+00	8336bafe-e6b6-4458-a09b-27b95023a438	f	\N	f	787990	2026-09-15 18:12:50.192875+00	\N	f	\N	f	\N	\N
valtraventures@gmail.com	\N	Valtra Ventures	landlord	2e4c6667-cb8b-44e5-814f-53290117477f	2026-09-15 18:10:43.759261+00	2026-09-15 18:11:30.261692+00	48af3d8f-c12d-41d4-bd10-e0a185d452dd	f	108623747971289941620	t	\N	\N	\N	f	\N	f	\N	\N
\.


--
-- Data for Name: water_readings; Type: TABLE DATA; Schema: public; Owner: pms_user
--

COPY public.water_readings (unit_id, reading_date, previous_reading, current_reading, rate_per_unit, id, created_at, updated_at) FROM stdin;
0ca483eb-54ce-4a68-b6ac-231e81a47f53	2026-07-31	602.00	610.00	130.00	7d4c3e7a-43f0-4463-9229-bf8c13359489	2026-08-07 12:08:31.978373+00	2026-08-07 12:08:31.978373+00
12540fc2-840b-461c-9c98-f9efde99b661	2026-08-08	220.00	225.00	130.00	5878a1dd-d4be-4c80-b7bb-3fa86fdb9aaa	2026-08-08 20:45:50.385171+00	2026-08-08 20:45:50.385171+00
\.


--
-- Name: activity_logs activity_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_pkey PRIMARY KEY (id);


--
-- Name: alembic_version alembic_version_pkc; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.alembic_version
    ADD CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num);


--
-- Name: electricity_readings electricity_readings_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.electricity_readings
    ADD CONSTRAINT electricity_readings_pkey PRIMARY KEY (id);


--
-- Name: expenses expenses_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_pkey PRIMARY KEY (id);


--
-- Name: generated_reports generated_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.generated_reports
    ADD CONSTRAINT generated_reports_pkey PRIMARY KEY (id);


--
-- Name: invoices invoices_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_pkey PRIMARY KEY (id);


--
-- Name: lease_documents lease_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.lease_documents
    ADD CONSTRAINT lease_documents_pkey PRIMARY KEY (id);


--
-- Name: leases leases_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.leases
    ADD CONSTRAINT leases_pkey PRIMARY KEY (id);


--
-- Name: locations locations_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_pkey PRIMARY KEY (id);


--
-- Name: mpesa_transactions mpesa_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.mpesa_transactions
    ADD CONSTRAINT mpesa_transactions_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: organizations organizations_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.organizations
    ADD CONSTRAINT organizations_pkey PRIMARY KEY (id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: platform_payments platform_payments_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.platform_payments
    ADD CONSTRAINT platform_payments_pkey PRIMARY KEY (id);


--
-- Name: platform_settings platform_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.platform_settings
    ADD CONSTRAINT platform_settings_pkey PRIMARY KEY (id);


--
-- Name: properties properties_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.properties
    ADD CONSTRAINT properties_pkey PRIMARY KEY (id);


--
-- Name: support_ticket_replies support_ticket_replies_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.support_ticket_replies
    ADD CONSTRAINT support_ticket_replies_pkey PRIMARY KEY (id);


--
-- Name: support_tickets support_tickets_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.support_tickets
    ADD CONSTRAINT support_tickets_pkey PRIMARY KEY (id);


--
-- Name: tenants tenants_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_pkey PRIMARY KEY (id);


--
-- Name: units units_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.units
    ADD CONSTRAINT units_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: water_readings water_readings_pkey; Type: CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.water_readings
    ADD CONSTRAINT water_readings_pkey PRIMARY KEY (id);


--
-- Name: ix_activity_logs_organization_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_activity_logs_organization_id ON public.activity_logs USING btree (organization_id);


--
-- Name: ix_electricity_readings_unit_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_electricity_readings_unit_id ON public.electricity_readings USING btree (unit_id);


--
-- Name: ix_expenses_organization_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_expenses_organization_id ON public.expenses USING btree (organization_id);


--
-- Name: ix_expenses_property_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_expenses_property_id ON public.expenses USING btree (property_id);


--
-- Name: ix_generated_reports_organization_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_generated_reports_organization_id ON public.generated_reports USING btree (organization_id);


--
-- Name: ix_invoices_invoice_number; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE UNIQUE INDEX ix_invoices_invoice_number ON public.invoices USING btree (invoice_number);


--
-- Name: ix_invoices_lease_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_invoices_lease_id ON public.invoices USING btree (lease_id);


--
-- Name: ix_lease_documents_lease_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_lease_documents_lease_id ON public.lease_documents USING btree (lease_id);


--
-- Name: ix_leases_tenant_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_leases_tenant_id ON public.leases USING btree (tenant_id);


--
-- Name: ix_leases_unit_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_leases_unit_id ON public.leases USING btree (unit_id);


--
-- Name: ix_locations_organization_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_locations_organization_id ON public.locations USING btree (organization_id);


--
-- Name: ix_mpesa_transactions_checkout_request_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE UNIQUE INDEX ix_mpesa_transactions_checkout_request_id ON public.mpesa_transactions USING btree (checkout_request_id);


--
-- Name: ix_mpesa_transactions_organization_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_mpesa_transactions_organization_id ON public.mpesa_transactions USING btree (organization_id);


--
-- Name: ix_notifications_organization_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_notifications_organization_id ON public.notifications USING btree (organization_id);


--
-- Name: ix_payments_invoice_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_payments_invoice_id ON public.payments USING btree (invoice_id);


--
-- Name: ix_payments_lease_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_payments_lease_id ON public.payments USING btree (lease_id);


--
-- Name: ix_platform_payments_organization_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_platform_payments_organization_id ON public.platform_payments USING btree (organization_id);


--
-- Name: ix_platform_settings_key; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE UNIQUE INDEX ix_platform_settings_key ON public.platform_settings USING btree (key);


--
-- Name: ix_properties_location_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_properties_location_id ON public.properties USING btree (location_id);


--
-- Name: ix_properties_organization_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_properties_organization_id ON public.properties USING btree (organization_id);


--
-- Name: ix_support_ticket_replies_ticket_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_support_ticket_replies_ticket_id ON public.support_ticket_replies USING btree (ticket_id);


--
-- Name: ix_support_tickets_organization_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_support_tickets_organization_id ON public.support_tickets USING btree (organization_id);


--
-- Name: ix_tenants_organization_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_tenants_organization_id ON public.tenants USING btree (organization_id);


--
-- Name: ix_units_property_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_units_property_id ON public.units USING btree (property_id);


--
-- Name: ix_users_email; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE UNIQUE INDEX ix_users_email ON public.users USING btree (email);


--
-- Name: ix_users_google_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE UNIQUE INDEX ix_users_google_id ON public.users USING btree (google_id);


--
-- Name: ix_users_organization_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_users_organization_id ON public.users USING btree (organization_id);


--
-- Name: ix_water_readings_unit_id; Type: INDEX; Schema: public; Owner: pms_user
--

CREATE INDEX ix_water_readings_unit_id ON public.water_readings USING btree (unit_id);


--
-- Name: activity_logs activity_logs_organization_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id);


--
-- Name: electricity_readings electricity_readings_unit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.electricity_readings
    ADD CONSTRAINT electricity_readings_unit_id_fkey FOREIGN KEY (unit_id) REFERENCES public.units(id);


--
-- Name: expenses expenses_organization_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id);


--
-- Name: expenses expenses_property_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_property_id_fkey FOREIGN KEY (property_id) REFERENCES public.properties(id);


--
-- Name: generated_reports generated_reports_organization_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.generated_reports
    ADD CONSTRAINT generated_reports_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id);


--
-- Name: invoices invoices_electricity_reading_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_electricity_reading_id_fkey FOREIGN KEY (electricity_reading_id) REFERENCES public.electricity_readings(id);


--
-- Name: invoices invoices_lease_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_lease_id_fkey FOREIGN KEY (lease_id) REFERENCES public.leases(id);


--
-- Name: invoices invoices_water_reading_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_water_reading_id_fkey FOREIGN KEY (water_reading_id) REFERENCES public.water_readings(id);


--
-- Name: lease_documents lease_documents_lease_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.lease_documents
    ADD CONSTRAINT lease_documents_lease_id_fkey FOREIGN KEY (lease_id) REFERENCES public.leases(id);


--
-- Name: leases leases_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.leases
    ADD CONSTRAINT leases_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: leases leases_unit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.leases
    ADD CONSTRAINT leases_unit_id_fkey FOREIGN KEY (unit_id) REFERENCES public.units(id);


--
-- Name: locations locations_organization_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id);


--
-- Name: mpesa_transactions mpesa_transactions_organization_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.mpesa_transactions
    ADD CONSTRAINT mpesa_transactions_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id);


--
-- Name: notifications notifications_organization_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id);


--
-- Name: payments payments_invoice_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_invoice_id_fkey FOREIGN KEY (invoice_id) REFERENCES public.invoices(id);


--
-- Name: payments payments_lease_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_lease_id_fkey FOREIGN KEY (lease_id) REFERENCES public.leases(id);


--
-- Name: platform_payments platform_payments_organization_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.platform_payments
    ADD CONSTRAINT platform_payments_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id);


--
-- Name: properties properties_location_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.properties
    ADD CONSTRAINT properties_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.locations(id);


--
-- Name: properties properties_organization_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.properties
    ADD CONSTRAINT properties_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id);


--
-- Name: support_ticket_replies support_ticket_replies_ticket_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.support_ticket_replies
    ADD CONSTRAINT support_ticket_replies_ticket_id_fkey FOREIGN KEY (ticket_id) REFERENCES public.support_tickets(id);


--
-- Name: support_tickets support_tickets_organization_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.support_tickets
    ADD CONSTRAINT support_tickets_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id);


--
-- Name: tenants tenants_organization_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id);


--
-- Name: units units_property_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.units
    ADD CONSTRAINT units_property_id_fkey FOREIGN KEY (property_id) REFERENCES public.properties(id);


--
-- Name: users users_organization_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id);


--
-- Name: water_readings water_readings_unit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: pms_user
--

ALTER TABLE ONLY public.water_readings
    ADD CONSTRAINT water_readings_unit_id_fkey FOREIGN KEY (unit_id) REFERENCES public.units(id);


--
-- PostgreSQL database dump complete
--

\unrestrict fWX0O7NdBXH3PxA896MtasFgyhaBkJZ8K4m29htlULHfd5UV1hVNB3uDwjH8kX6

