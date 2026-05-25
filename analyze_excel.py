#!/usr/bin/env python3
import openpyxl
import json
from pathlib import Path

excel_file = Path('2026.xls')

try:
    wb = openpyxl.load_workbook(excel_file, data_only=False)
except Exception as e:
    print(f"Error loading workbook: {e}")
    exit(1)

sheets_info = {}

for sheet_name in wb.sheetnames:
    ws = wb[sheet_name]
    
    # Get headers
    headers = []
    for col in range(1, ws.max_column + 1):
        cell = ws.cell(row=1, column=col)
        headers.append(cell.value)
    
    # Get first 5 data rows
    sample_data = []
    for row_idx in range(2, min(7, ws.max_row + 1)):
        row_data = []
        for col in range(1, ws.max_column + 1):
            cell = ws.cell(row=row_idx, column=col)
            row_data.append(cell.value)
        sample_data.append(row_data)
    
    sheets_info[sheet_name] = {
        'max_rows': ws.max_row,
        'max_cols': ws.max_column,
        'headers': headers,
        'sample_rows': sample_data[:3]
    }

# Save to JSON for analysis
with open('excel_analysis.json', 'w', encoding='utf-8') as f:
    json.dump(sheets_info, f, indent=2, ensure_ascii=False, default=str)

print("✓ Excel analysis saved to excel_analysis.json")
print(f"\nFound {len(sheets_info)} sheets:")
for sheet_name, info in sheets_info.items():
    print(f"\n{sheet_name}:")
    print(f"  Rows: {info['max_rows']}, Columns: {info['max_cols']}")
    print(f"  Headers: {info['headers'][:10]}...")  # First 10 headers
