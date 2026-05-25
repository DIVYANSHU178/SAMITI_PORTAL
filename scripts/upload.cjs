const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Read .env manually
const envPath = path.join(__dirname, '..', '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) env[key.trim()] = value.trim();
});

const supabaseUrl = env.VITE_SUPABASE_URL;
const supabaseKey = env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Supabase credentials not found in .env');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function upload() {
    const stagingPath = path.join(__dirname, '..', 'migration_staging.json');
    if (!fs.existsSync(stagingPath)) {
        console.error('Staging file not found');
        return;
    }

    const data = JSON.parse(fs.readFileSync(stagingPath, 'utf8'));

    // 1. Ensure Financial Year exists
    console.log('Ensuring Financial Year 2025-2026 exists...');
    const { data: fy, error: fyError } = await supabase
        .from('financial_years')
        .upsert({ label: '2025-2026', start_date: '2025-04-01', end_date: '2026-03-31', is_active: true }, { onConflict: 'label' })
        .select()
        .single();
    
    if (fyError) {
        console.error('Error ensuring financial year:', fyError);
        return;
    }
    console.log('Financial Year ID:', fy.id);

    // 2. Upload Members and Yearly Records
    console.log(`Uploading ${data.Yearly.length} members and yearly records...`);
    for (const record of data.Yearly) {
        // Upsert Member
        const { data: member, error: mError } = await supabase
            .from('members')
            .upsert({
                member_number: record.member_number,
                name_hindi: record.name_hindi,
                mobile_number: record.mobile_number,
                joining_date: '2025-04-01' // Default for migration
            }, { onConflict: 'member_number' })
            .select()
            .single();
        
        if (mError) {
            console.error(`Error upserting member ${record.member_number}:`, mError);
            continue;
        }

        // Upsert Yearly Record
        const { error: yError } = await supabase
            .from('yearly_records')
            .upsert({
                member_id: member.id,
                financial_year_id: fy.id,
                opening_balance: record.opening_balance,
                yearly_deposit: record.yearly_deposit,
                returned_amount: record.returned_amount,
                final_balance: record.final_balance,
                loan_opening: record.loan_opening,
                loan_taken: record.loan_taken,
                loan_returned: record.loan_returned,
                pending_loan: record.loan_remaining,
                bonus_amount: record.total_bonus
            }, { onConflict: 'member_id,financial_year_id' });
        
        if (yError) {
            console.error(`Error upserting yearly record for ${record.member_number}:`, yError);
        }
    }

    // 3. Upload Monthly Records
    console.log('Uploading Monthly Records...');
    const monthMap = {
        'Jan': 1, 'Feb': 2, 'March': 3, 'April': 4, 'May': 5, 'June': 6,
        'July': 7, 'August': 8, 'Sept': 9, 'Oct': 10, 'Nov': 11, 'Dec': 12,
        'Mar': 3, 'Sep': 9, 'Aug': 8, 'Jun': 6, 'Jul': 7
    };

    for (const [sheetName, records] of Object.entries(data.Monthly)) {
        console.log(`Processing sheet: ${sheetName}`);
        const [monthStr, yearShort] = sheetName.split('-');
        const month = monthMap[monthStr] || monthMap[monthStr.substring(0, 3)];
        const year = 2000 + parseInt(yearShort);

        if (!month) {
            console.warn(`Could not map month for ${sheetName}`);
            continue;
        }

        for (const record of records) {
            // Get member ID
            const { data: member } = await supabase
                .from('members')
                .select('id')
                .eq('member_number', record.member_number)
                .single();
            
            if (!member) continue;

            // Upsert Monthly Record
            // Note: We include membership_fee, contribution_return, loan_given
            const { error: monError } = await supabase
                .from('monthly_records')
                .upsert({
                    member_id: member.id,
                    financial_year_id: fy.id,
                    month: month,
                    year: year,
                    membership_fee: record.membership_fee || 0,
                    deposit_amount: record.monthly_deposit || 0,
                    contribution_return: record.contribution_return || 0,
                    loan_installment: record.loan_return || 0,
                    interest_paid: record.loan_interest || 0,
                    late_fee: record.late_fee || 0,
                    loan_given: record.loan_given || 0,
                    total_paid: record.grand_total || 0
                }, { onConflict: 'member_id,financial_year_id,month,year' });
            
            if (monError) {
                // If columns missing, this will fail. We log it.
                if (monError.message.includes('column') || monError.message.includes('schema cache')) {
                    // Retry without new columns
                    await supabase
                        .from('monthly_records')
                        .upsert({
                            member_id: member.id,
                            financial_year_id: fy.id,
                            month: month,
                            year: year,
                            deposit_amount: record.monthly_deposit || 0,
                            loan_installment: record.loan_return || 0,
                            interest_paid: record.loan_interest || 0,
                            late_fee: record.late_fee || 0,
                            total_paid: record.grand_total || 0
                        }, { onConflict: 'member_id,financial_year_id,month,year' });
                } else {
                    console.error(`Error upserting monthly record for ${record.member_number} in ${sheetName}:`, monError);
                }
            }
        }
    }

    console.log('\nMigration Complete!');
    console.log('NOTE: Some columns like membership_fee, contribution_return, and loan_given might have been skipped if they do not exist in your Supabase table.');
    console.log('To support these columns, run the following SQL in Supabase SQL Editor:');
    console.log('ALTER TABLE monthly_records ADD COLUMN IF NOT EXISTS membership_fee DECIMAL(15, 2) DEFAULT 0;');
    console.log('ALTER TABLE monthly_records ADD COLUMN IF NOT EXISTS contribution_return DECIMAL(15, 2) DEFAULT 0;');
    console.log('ALTER TABLE monthly_records ADD COLUMN IF NOT EXISTS loan_given DECIMAL(15, 2) DEFAULT 0;');
}

upload();
