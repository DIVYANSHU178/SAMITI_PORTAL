const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// Robust Krutidev 010 to Unicode Mapping
const mapping = [
    ["ñ", "रु"], ["Q+Z", "त्त"], ["sas", "ो"], ["aa", "ा"], [")Z", "ो"], ["ZZ", "्र"],
    ["¡", "ी"], ["£", "़"], ["¤", "ा"], ["¥", "ो"], ["¦", "ौ"], ["§", "ु"], ["¨", "ु"], ["ª", "ु"],
    ["R", "ृ"], ["S", "े"], ["T", "ै"], ["U", "ो"], ["V", "ौ"],
    ["vks", "ओ"], ["vkS", "औ"], ["vk", "आ"], ["v", "अ"], ["b±", "ईं"], ["Ã", "ई"], ["bZ", "ई"], ["b", "इ"], ["m", "उ"], ["Å", "ऊ"], [",s", "ऐ"], [",", "ए"], ["_", "अं"], ["ô", "ऑ"], ["d", "क"], ["Dk", "का"], ["D", "क"], ["[k", "ख"], ["[", "ख"], ["x", "ग"], ["Xk", "गा"], ["X", "ग"], ["?k", "घ"], ["?", "घ"], ["³", "ङ"], ["pkS", "चौ"], ["p", "च"], ["Pk", "चा"], ["P", "च"], ["N", "छ"], ["t", "ज"], ["Tk", "जा"], ["T", "ज"], [">", "झ"], ["÷", "झ"], ["¥", "ञ"], ["V", "ट"], ["B", "ठ"], ["M", "ड"], ["<", "ढ"], [".", "ण"], ["r", "त"], ["Rk", "ता"], ["R", "त"], ["Fk", "थ"], ["F", "थ"], ["n", "द"], ["N", "ध"], ["/k", "ध"], ["/", "ध"], ["u", "न"], ["Uk", "ना"], ["U", "न"], ["i", "प"], ["Ik", "पा"], ["I", "प"], ["Q", "फ"], ["Qk", "फा"], ["Q", "फ"], ["c", "ब"], ["Ck", "बा"], ["C", "ब"], ["Hk", "भ"], ["H", "भ"], ["e", "म"], ["Ek", "मा"], ["E", "म"], ["y", "य"], ["Yk", "या"], ["Y", "य"], ["j", "र"], ["y", "ल"], ["Yk", "ला"], ["Y", "ल"], ["o", "व"], ["Ok", "वा"], ["O", "व"], ["श", "श"], ["ष", "ष"], ["l", "स"], ["Lk", "सा"], ["L", "स"], ["g", "ह"], ["Gk", "हा"], ["G", "ह"], ["{k", "क्ष"], ["{", "क्ष"], ["=", "त्र"], ["«", "त्र"], ["K", "ज्ञ"],
    ["k", "ा"], ["h", "ी"], ["q", "ु"], ["w", "ू"], ["s", "े"], ["S", "ै"], ["ks", "ो"], ["kS", "ौ"], ["'", "ु"], ["\"", "ू"], ["`", "ृ"], ["a", "ं"], ["% ", "ः"], ["=", "़"], ["+", "़"], ["f", "ि"], ["z", "्र"], ["Z", "र्"]
];

function convertKrutiDev(text) {
    if (!text || typeof text !== 'string') return text;
    let unicode = text;

    // Apply basic mapping
    mapping.forEach(([kruti, uni]) => {
        unicode = unicode.split(kruti).join(uni);
    });

    // Reordering Logic for 'i' matra (ि)
    unicode = unicode.replace(/f([a-zA-Z0-9]+)/g, (match, p1) => {
        return p1 + "ि";
    });

    // Reordering Logic for 'reph' (र्)
    unicode = unicode.replace(/([क-ह])([ािीुूेैोौं]*)Z/g, "र्$1$2");

    return unicode;
}

const excelPath = path.join(__dirname, '..', '2026.xls');
if (!fs.existsSync(excelPath)) {
    console.error(`Excel file not found at ${excelPath}`);
    process.exit(1);
}

const workbook = XLSX.readFile(excelPath);

const migrationData = {
    Yearly: [],
    Monthly: {}
};

workbook.SheetNames.forEach(sheetName => {
    const worksheet = workbook.Sheets[sheetName];
    const rawData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    if (sheetName === 'Yearly') {
        const members = [];
        for (let i = 0; i < rawData.length; i++) {
            const row = rawData[i];
            if (!row || row.length < 2) continue;
            
            // Skip header rows (look for number in first column)
            if (typeof row[0] !== 'number') continue;
            
            members.push({
                member_number: row[0],
                name_hindi: convertKrutiDev(row[1]),
                opening_balance: row[2] || 0,
                yearly_deposit: row[3] || 0,
                returned_amount: row[4] || 0,
                final_balance: row[5] || 0,
                loan_opening: row[6] || 0,
                loan_taken: row[7] || 0,
                loan_returned: row[8] || 0,
                loan_remaining: row[9] || 0,
                bonus_12: row[10] || 0,
                bonus_6: row[11] || 0,
                total_bonus: row[12] || 0,
                mobile_number: row[14] ? String(row[14]) : '',
                entry_date_time: '2025-04-01'
            });
        }
        migrationData[sheetName] = members;
    } else if (sheetName.includes('-25') || sheetName.includes('-26')) {
        const members = [];
        for (let i = 0; i < rawData.length; i++) {
            const row = rawData[i];
            if (!row || row.length < 2) continue;
            
            // Skip header rows
            if (typeof row[0] !== 'number') continue;
            
            members.push({
                member_number: row[0],
                name_hindi: convertKrutiDev(row[1]),
                membership_fee: row[2] || 0,
                monthly_deposit: row[3] || 0,
                contribution_return: row[4] || 0,
                loan_return: row[5] || 0,
                loan_interest: row[6] || 0,
                late_fee: row[7] || 0,
                grand_total: row[8] || 0,
                loan_given: row[9] || 0,
                entry_date_time: '' // Will be derived from sheet name
            });
        }
        migrationData.Monthly[sheetName] = members;
    }
});

const outputPath = path.join(__dirname, '..', 'migration_staging.json');
fs.writeFileSync(outputPath, JSON.stringify(migrationData, null, 2));
console.log(`Migration staging data saved to ${outputPath}`);
console.log(`Processed ${migrationData.Yearly.length} yearly records and ${Object.keys(migrationData.Monthly).length} monthly sheets.`);
