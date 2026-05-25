-- Supabase Schema for Samiti Record Management System

-- 1. Profiles (extending Supabase Auth users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  role TEXT DEFAULT 'viewer' CHECK (role IN ('admin', 'manager', 'viewer')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Financial Years
CREATE TABLE financial_years (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  label TEXT NOT NULL UNIQUE, -- e.g., "2025-2026"
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Members
CREATE TABLE members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  member_number INTEGER UNIQUE NOT NULL,
  name_hindi TEXT NOT NULL,
  name_english TEXT,
  mobile_number TEXT,
  address TEXT,
  joining_date DATE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Yearly Records (Summary Balances)
CREATE TABLE yearly_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id UUID REFERENCES members(id) ON DELETE CASCADE,
  financial_year_id UUID REFERENCES financial_years(id) ON DELETE CASCADE,
  opening_balance DECIMAL(15, 2) DEFAULT 0,
  yearly_deposit DECIMAL(15, 2) DEFAULT 0,
  returned_amount DECIMAL(15, 2) DEFAULT 0,
  final_balance DECIMAL(15, 2) DEFAULT 0,
  loan_opening DECIMAL(15, 2) DEFAULT 0,
  loan_taken DECIMAL(15, 2) DEFAULT 0,
  loan_returned DECIMAL(15, 2) DEFAULT 0,
  pending_loan DECIMAL(15, 2) DEFAULT 0,
  bonus_amount DECIMAL(15, 2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(member_id, financial_year_id)
);

-- 5. Monthly Records (Monthly Ledger Values)
CREATE TABLE monthly_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id UUID REFERENCES members(id) ON DELETE CASCADE,
  financial_year_id UUID REFERENCES financial_years(id) ON DELETE CASCADE,
  month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  year INTEGER NOT NULL,
  deposit_amount DECIMAL(15, 2) DEFAULT 0,
  loan_installment DECIMAL(15, 2) DEFAULT 0,
  interest_paid DECIMAL(15, 2) DEFAULT 0,
  late_fee DECIMAL(15, 2) DEFAULT 0,
  total_paid DECIMAL(15, 2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(member_id, financial_year_id, month, year)
);

-- 6. Loans (Historical Loan Data)
CREATE TABLE loans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id UUID REFERENCES members(id) ON DELETE CASCADE,
  amount DECIMAL(15, 2) NOT NULL,
  interest_rate DECIMAL(5, 2) NOT NULL,
  issue_date DATE NOT NULL,
  due_date DATE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paid', 'overdue')),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Audit Logs
CREATE TABLE audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  old_data JSONB,
  new_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Settings
CREATE TABLE settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Raw Imports (Migration Staging)
CREATE TABLE raw_imports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sheet_name TEXT,
  raw_data JSONB,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'validated', 'imported', 'failed')),
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS (Row Level Security) - Basic setup
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE yearly_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE monthly_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Public profiles are viewable by everyone." ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update their own profile." ON profiles FOR UPDATE USING (auth.uid() = id);

-- Development Policies (Simplified for prototype)
-- Note: In production, these should be restricted to authenticated users or specific roles.

-- Financial Years
CREATE POLICY "Enable read for all" ON financial_years FOR SELECT USING (true);
CREATE POLICY "Enable insert for all" ON financial_years FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for all" ON financial_years FOR UPDATE USING (true);
CREATE POLICY "Enable delete for all" ON financial_years FOR DELETE USING (true);

-- Members
CREATE POLICY "Enable read for all" ON members FOR SELECT USING (true);
CREATE POLICY "Enable insert for all" ON members FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for all" ON members FOR UPDATE USING (true);
CREATE POLICY "Enable delete for all" ON members FOR DELETE USING (true);

-- Yearly Records
CREATE POLICY "Enable read for all" ON yearly_records FOR SELECT USING (true);
CREATE POLICY "Enable insert for all" ON yearly_records FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for all" ON yearly_records FOR UPDATE USING (true);
CREATE POLICY "Enable delete for all" ON yearly_records FOR DELETE USING (true);

-- Monthly Records
CREATE POLICY "Enable read for all" ON monthly_records FOR SELECT USING (true);
CREATE POLICY "Enable insert for all" ON monthly_records FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for all" ON monthly_records FOR UPDATE USING (true);
CREATE POLICY "Enable delete for all" ON monthly_records FOR DELETE USING (true);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON members FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_yearly_records_updated_at BEFORE UPDATE ON yearly_records FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_monthly_records_updated_at BEFORE UPDATE ON monthly_records FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_loans_updated_at BEFORE UPDATE ON loans FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
