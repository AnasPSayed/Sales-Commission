-- Database setup script
-- Create tables

CREATE TABLE dbo.Users (
    id INT IDENTITY(1,1) PRIMARY KEY,
    email NVARCHAR(255) NOT NULL UNIQUE,
    password_hash NVARCHAR(255) NOT NULL,
    full_name NVARCHAR(255) NOT NULL,
    role NVARCHAR(50) NOT NULL CHECK (role IN ('EMPLOYER', 'EMPLOYEE')),
    is_active BIT NOT NULL DEFAULT 1,
    created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE dbo.CommissionSettings (
    id INT IDENTITY(1,1) PRIMARY KEY,
    commission_percentage DECIMAL(5,2) NOT NULL,
    updated_by_user_id INT NOT NULL FOREIGN KEY REFERENCES dbo.Users(id),
    updated_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE dbo.Orders (
    id INT IDENTITY(1,1) PRIMARY KEY,
    employee_user_id INT NOT NULL FOREIGN KEY REFERENCES dbo.Users(id),
    order_number NVARCHAR(100) NOT NULL UNIQUE,
    sales_amount DECIMAL(18,2) NOT NULL CHECK (sales_amount >= 0),
    commission_percentage DECIMAL(5,2) NOT NULL,
    commission_amount AS (ROUND(sales_amount * commission_percentage / 100.0, 2)) PERSISTED,
    notes NVARCHAR(500) NULL,
    created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

-- Seed employer (replace password_hash with a bcrypt hash)
INSERT INTO dbo.Users (email, password_hash, full_name, role)
VALUES ('employer@company.com', '$2a$10$exampleReplaceWithRealBcryptHash', 'Employer', 'EMPLOYER');

-- Initial commission setting (assumes employer id = 1)
INSERT INTO dbo.CommissionSettings (commission_percentage, updated_by_user_id)
VALUES (5.00, 1);
