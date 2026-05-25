import openpyxl
import sys

try:
    wb = openpyxl.load_workbook('c:\\CODES\\SAMITI\\samiti\\2026.xls')
    
    print("=" * 80)
    print("SAMITI EXCEL FILE STRUCTURE ANALYSIS")
    print("=" * 80)
    print(f"\nTotal Sheets: {len(wb.sheetnames)}")
    print(f"Sheet Names: {wb.sheetnames}\n")
    
    for idx, sheet_name in enumerate(wb.sheetnames[:5]):  # First 5 sheets
        ws = wb[sheet_name]
        print(f"\n{'-' * 80}")
        print(f"Sheet {idx+1}: '{sheet_name}'")
        print(f"{'-' * 80}")
        print(f"Dimensions: {ws.max_row} rows × {ws.max_column} columns\n")
        
        # Get all headers
        print("HEADERS:")
        headers = []
        for col in range(1, min(ws.max_column + 1, 30)):
            cell_value = ws.cell(row=1, column=col).value
            headers.append(cell_value)
            print(f"  Col {col:2d}: {cell_value}")
        
        # Show first 2 data rows
        print("\nSAMPLE DATA (First 2 rows):")
        for row_idx in range(2, min(4, ws.max_row + 1)):
            print(f"\n  Row {row_idx}:")
            for col in range(1, min(len(headers) + 1, 20)):
                value = ws.cell(row=row_idx, column=col).value
                if value is not None:
                    print(f"    {headers[col-1]}: {value}")

except Exception as e:
    print(f"ERROR: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
