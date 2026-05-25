const fs = require('fs');
const path = require('path');

// Try to read the Excel file using xlsx if available
try {
  const XLSX = require('xlsx');
  
  const filePath = path.join(__dirname, '2026.xls');
  console.log(`Reading Excel file: ${filePath}\n`);
  
  const workbook = XLSX.readFile(filePath);
  
  console.log('Sheet Names:', workbook.SheetNames);
  console.log(`\nTotal Sheets: ${workbook.SheetNames.length}\n`);
  
  // Analyze first 3 sheets
  workbook.SheetNames.slice(0, 3).forEach((sheetName, idx) => {
    console.log(`\n${'='.repeat(80)}`);
    console.log(`Sheet ${idx+1}: ${sheetName}`);
    console.log(`${'='.repeat(80)}`);
    
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    if (data.length > 0) {
      const headers = data[0];
      console.log(`\nHeaders (${headers.length} columns):`);
      headers.forEach((h, i) => {
        console.log(`  Col ${i+1}: ${h}`);
      });
      
      console.log('\nFirst 2 data rows:');
      for (let i = 1; i < Math.min(3, data.length); i++) {
        console.log(`\nRow ${i+1}:`, data[i]);
      }
      
      console.log(`\n\nTotal rows: ${data.length}`);
    }
  });
  
} catch (error) {
  console.error('Error:', error.message);
  console.log('\nNote: xlsx module may not be installed.');
  console.log('Try running: npm install xlsx');
  process.exit(1);
}
