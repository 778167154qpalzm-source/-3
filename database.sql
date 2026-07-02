-- ==========================================================
-- SQL Server Database Schema
-- Project: Apex University Academic Management System
-- Target DBMS: Microsoft SQL Server 2016+
-- ==========================================================

USE [master];
GO

-- Create database if not exists
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'ApexUniversityDB')
BEGIN
    CREATE DATABASE [ApexUniversityDB];
END
GO

USE [ApexUniversityDB];
GO

-- ==========================================================
-- DROP TABLES (If exist for clean install)
-- ==========================================================
IF OBJECT_ID('dbo.AttendanceRecords', 'U') IS NOT NULL DROP TABLE dbo.AttendanceRecords;
IF OBJECT_ID('dbo.AttendanceSheets', 'U') IS NOT NULL DROP TABLE dbo.AttendanceSheets;
IF OBJECT_ID('dbo.Materials', 'U') IS NOT NULL DROP TABLE dbo.Materials;
IF OBJECT_ID('dbo.Notifications', 'U') IS NOT NULL DROP TABLE dbo.Notifications;
IF OBJECT_ID('dbo.Activities', 'U') IS NOT NULL DROP TABLE dbo.Activities;
IF OBJECT_ID('dbo.Students', 'U') IS NOT NULL DROP TABLE dbo.Students;
IF OBJECT_ID('dbo.Administrators', 'U') IS NOT NULL DROP TABLE dbo.Administrators;
IF OBJECT_ID('dbo.Settings', 'U') IS NOT NULL DROP TABLE dbo.Settings;
GO

-- ==========================================================
-- CREATE CORE SCHEMAS & TABLES
-- ==========================================================

-- 1. System Settings
CREATE TABLE dbo.Settings (
    SettingsID INT IDENTITY(1,1) PRIMARY KEY,
    UniversityName NVARCHAR(150) NOT NULL,
    ActiveSemester NVARCHAR(100) NOT NULL,
    AllowSelfUpdate BIT NOT NULL DEFAULT 1,
    SystemStatus NVARCHAR(50) NOT NULL DEFAULT 'Online',
    UpdatedAt DATETIME2 DEFAULT SYSUTCDATETIME()
);

-- 2. Administrators
CREATE TABLE dbo.Administrators (
    AdminID NVARCHAR(50) PRIMARY KEY,
    FullName NVARCHAR(150) NOT NULL,
    CountryCode CHAR(2) NOT NULL,
    CountryName NVARCHAR(100) NOT NULL,
    PhoneNumber NVARCHAR(30) NOT NULL,
    LoginCode NVARCHAR(50) NOT NULL UNIQUE,
    CreatedDate DATETIME2 DEFAULT SYSUTCDATETIME()
);

-- 3. Students & Class Representatives
CREATE TABLE dbo.Students (
    StudentID NVARCHAR(50) PRIMARY KEY,
    FullName NVARCHAR(150) NOT NULL,
    CountryCode CHAR(2) NOT NULL,
    CountryName NVARCHAR(100) NOT NULL,
    PhoneNumber NVARCHAR(30) NOT NULL,
    Department NVARCHAR(100) NOT NULL CHECK (Department IN (
        N'Information Technology', N'Medical Assistant', N'Accounting', N'Pharmacy', N'Business Administration'
    )),
    AcademicYear NVARCHAR(50) NOT NULL CHECK (AcademicYear IN (
        N'Year 1', N'Year 2', N'Year 3', N'Year 4'
    )),
    LoginCode NVARCHAR(50) NOT NULL UNIQUE,
    [Status] NVARCHAR(20) NOT NULL DEFAULT 'Active' CHECK ([Status] IN ('Active', 'Inactive')),
    IsRepresentative BIT NOT NULL DEFAULT 0,
    Photo NVARCHAR(MAX) NULL, -- Stores base64 profile picture
    CreatedDate DATETIME2 DEFAULT SYSUTCDATETIME()
);

-- 4. Academic Materials / Syllabus
CREATE TABLE dbo.Materials (
    MaterialID NVARCHAR(50) PRIMARY KEY,
    Title NVARCHAR(200) NOT NULL,
    FileType NVARCHAR(10) NOT NULL CHECK (FileType IN ('PDF', 'DOCX', 'PPTX')),
    FileName NVARCHAR(250) NOT NULL,
    FileSize NVARCHAR(30) NOT NULL,
    Department NVARCHAR(100) NOT NULL,
    AcademicYear NVARCHAR(50) NOT NULL,
    UploadedBy NVARCHAR(150) NOT NULL,
    UploadedDate DATETIME2 DEFAULT SYSUTCDATETIME()
);

-- 5. Daily Attendance Sheets
CREATE TABLE dbo.AttendanceSheets (
    SheetID NVARCHAR(50) PRIMARY KEY,
    LogDate DATE NOT NULL,
    Department NVARCHAR(100) NOT NULL,
    AcademicYear NVARCHAR(50) NOT NULL,
    SubmittedBy NVARCHAR(150) NOT NULL,
    SubmittedDate DATETIME2 DEFAULT SYSUTCDATETIME(),
    CONSTRAINT UQ_AttendanceSheet UNIQUE (LogDate, Department, AcademicYear)
);

-- 6. Attendance Individual Student Records (M:N Relationship Student to AttendanceSheet)
CREATE TABLE dbo.AttendanceRecords (
    RecordID INT IDENTITY(1,1) PRIMARY KEY,
    SheetID NVARCHAR(50) NOT NULL FOREIGN KEY REFERENCES dbo.AttendanceSheets(SheetID) ON DELETE CASCADE,
    StudentID NVARCHAR(50) NOT NULL FOREIGN KEY REFERENCES dbo.Students(StudentID) ON DELETE CASCADE,
    [Status] NVARCHAR(15) NOT NULL CHECK ([Status] IN ('Present', 'Absent', 'Late')),
    CONSTRAINT UQ_RecordPerSheet UNIQUE (SheetID, StudentID)
);

-- 7. System Bulletin / Notifications
CREATE TABLE dbo.Notifications (
    NotificationID NVARCHAR(50) PRIMARY KEY,
    Title NVARCHAR(200) NOT NULL,
    Content NVARCHAR(MAX) NOT NULL,
    CreatedBy NVARCHAR(150) NOT NULL,
    CreatedDate DATETIME2 DEFAULT SYSUTCDATETIME(),
    Department NVARCHAR(100) NOT NULL DEFAULT 'All',
    AcademicYear NVARCHAR(50) NOT NULL DEFAULT 'All'
);

-- 8. Audit logs / Activities
CREATE TABLE dbo.Activities (
    ActivityID NVARCHAR(50) PRIMARY KEY,
    [User] NVARCHAR(150) NOT NULL,
    [Role] NVARCHAR(100) NOT NULL,
    [Action] NVARCHAR(MAX) NOT NULL,
    [Timestamp] DATETIME2 DEFAULT SYSUTCDATETIME()
);
GO

-- ==========================================================
-- CREATE PERFORMANCE INDEXES
-- ==========================================================
CREATE NONCLUSTERED INDEX IX_Students_Dept_Year ON dbo.Students(Department, AcademicYear, [Status]);
CREATE NONCLUSTERED INDEX IX_Materials_Dept_Year ON dbo.Materials(Department, AcademicYear);
CREATE NONCLUSTERED INDEX IX_AttendanceSheets_Date ON dbo.AttendanceSheets(LogDate);
CREATE NONCLUSTERED INDEX IX_AttendanceRecords_Student ON dbo.AttendanceRecords(StudentID);
GO

-- ==========================================================
-- CREATE SCHEMAS LOGICAL VIEWS
-- ==========================================================
CREATE VIEW dbo.vw_StudentAttendanceTimeline
AS
SELECT 
    s.StudentID,
    s.FullName,
    s.Department,
    s.AcademicYear,
    ash.LogDate,
    ar.[Status],
    ash.SubmittedBy
FROM dbo.Students s
JOIN dbo.AttendanceRecords ar ON s.StudentID = ar.StudentID
JOIN dbo.AttendanceSheets ash ON ar.SheetID = ash.SheetID;
GO

-- ==========================================================
-- STORED PROCEDURES
-- ==========================================================
CREATE PROCEDURE dbo.sp_RegisterStudent
    @FullName NVARCHAR(150),
    @CountryCode CHAR(2),
    @CountryName NVARCHAR(100),
    @PhoneNumber NVARCHAR(30),
    @Department NVARCHAR(100),
    @AcademicYear NVARCHAR(50),
    @LoginCode NVARCHAR(50),
    @IsRep BIT,
    @NewStudentID NVARCHAR(50) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @NextSeq INT;
    SELECT @NextSeq = ISNULL(COUNT(*), 0) + 1 FROM dbo.Students;
    SET @NewStudentID = 'STU' + RIGHT('000' + CAST(@NextSeq AS NVARCHAR(10)), 3);

    INSERT INTO dbo.Students (StudentID, FullName, CountryCode, CountryName, PhoneNumber, Department, AcademicYear, LoginCode, IsRepresentative)
    VALUES (@NewStudentID, @FullName, @CountryCode, @CountryName, @PhoneNumber, @Department, @AcademicYear, @LoginCode, @IsRep);
END
GO

-- ==========================================================
-- SEED DATA STATEMENTS
-- ==========================================================

-- Settings Seed
INSERT INTO dbo.Settings (UniversityName, ActiveSemester, AllowSelfUpdate, SystemStatus)
VALUES (N'Apex Global University', N'Summer Semester 2026', 1, N'Online');

-- Admin Seed
INSERT INTO dbo.Administrators (AdminID, FullName, CountryCode, CountryName, PhoneNumber, LoginCode)
VALUES (N'ADM001', N'Dr. Sarah Jenkins', 'US', N'United States', N'+1234567890', N'ADMIN123');

-- Students Seed
INSERT INTO dbo.Students (StudentID, FullName, CountryCode, CountryName, PhoneNumber, Department, AcademicYear, LoginCode, [Status], IsRepresentative)
VALUES 
(N'STU001', N'Amara Okoye', 'NG', N'Nigeria', N'+2348012345678', N'Information Technology', N'Year 3', N'STU123', 'Active', 0),
(N'STU002', N'Marcus Vance', 'GB', N'United Kingdom', N'+44123456789', N'Information Technology', N'Year 3', N'REP123', 'Active', 1),
(N'STU003', N'Elena Rostova', 'CA', N'Canada', N'+1987654321', N'Medical Assistant', N'Year 2', N'STU456', 'Active', 0),
(N'STU004', N'Ahmed Al-Mansoor', 'AE', N'United Arab Emirates', N'+971501234567', N'Pharmacy', N'Year 4', N'STU789', 'Active', 0),
(N'STU005', N'Yuki Tanaka', 'JP', N'Japan', N'+819012345678', N'Accounting', N'Year 1', N'STU111', 'Inactive', 0);

-- Materials Seed
INSERT INTO dbo.Materials (MaterialID, Title, FileType, FileName, FileSize, Department, AcademicYear, UploadedBy)
VALUES 
(N'MAT001', N'Advanced Data Structures & Algorithms Syllabus', 'PDF', N'data_structures_syllabus.pdf', N'1.2 MB', N'Information Technology', N'Year 3', N'Dr. Sarah Jenkins'),
(N'MAT002', N'Introduction to Clinical Anatomy', 'PPTX', N'clinical_anatomy_intro.pptx', N'4.5 MB', N'Medical Assistant', N'Year 2', N'Dr. Sarah Jenkins'),
(N'MAT003', N'Principles of Financial Accounting', 'DOCX', N'financial_accounting_principles.docx', N'850 KB', N'Accounting', N'Year 1', N'Dr. Sarah Jenkins');

-- Attendance Sheets Seed
INSERT INTO dbo.AttendanceSheets (SheetID, LogDate, Department, AcademicYear, SubmittedBy)
VALUES (N'ATT001', '2026-07-01', N'Information Technology', N'Year 3', N'Marcus Vance');

-- Attendance Individual Records Seed
INSERT INTO dbo.AttendanceRecords (SheetID, StudentID, [Status])
VALUES 
(N'ATT001', N'STU001', 'Present'),
(N'ATT001', N'STU002', 'Present');

-- Notifications Seed
INSERT INTO dbo.Notifications (NotificationID, Title, Content, CreatedBy, Department, AcademicYear)
VALUES 
(N'NOT001', N'End of Semester Registration Deadline', N'Please ensure all academic registrations for the upcoming semester are submitted before July 15th. Late registrations will incur a penalty fee.', N'Dr. Sarah Jenkins', N'All', N'All'),
(N'NOT002', N'Special Workshop: AI in Healthcare', N'An exclusive seminar on Artificial Intelligence applications in Pharmacology and Medical Assisting. Mandatory for Pharmacy and Medical Assistant students.', N'Dr. Sarah Jenkins', N'Medical Assistant', N'Year 2');

-- Activities Logs Seed
INSERT INTO dbo.Activities (ActivityID, [User], [Role], [Action])
VALUES 
(N'ACT001', N'Dr. Sarah Jenkins', N'Administrator', N'Created student profile for Yuki Tanaka'),
(N'ACT002', N'Marcus Vance', N'Class Representative', N'Submitted today''s attendance for Information Technology - Year 3');
GO
