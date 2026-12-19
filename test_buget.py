import sys, subprocess, openpyxl, formulas
from datetime import date
S = sys.argv[1]
subprocess.run([sys.executable, S+"/build_buget.py", S+"/t.xlsx", "20"], check=True)
wb = openpyxl.load_workbook(S+"/t.xlsx")
ch, ve = wb["Cheltuieli"], wb["Venituri"]
rows = [(date(2027,1,15),"x","Cumpărături de mâncare",188),(date(2027,1,20),"x","Curent",210),
        (date(2027,2,2),"x","Curent",190),(date(2026,12,31),"x","Curent",999),(date(2027,1,31),"x","",50)]
for i,(d,n,c,s) in enumerate(rows):
    r=6+i; ch.cell(row=r,column=1,value=d); ch.cell(row=r,column=2,value=n); ch.cell(row=r,column=3,value=c or None); ch.cell(row=r,column=4,value=s)
ve.cell(row=6,column=1,value=date(2027,1,25)); ve.cell(row=6,column=3,value=4000)
wb.save(S+"/t.xlsx")
sol = formulas.ExcelModel().loads(S+"/t.xlsx").finish().calculate()
def v(sheet, cell):
    for k,val in sol.items():
        if k.upper().endswith(f"{sheet.upper()}'!{cell}") or k.upper().endswith(f"{sheet.upper()}!{cell}"):
            return val.value[0,0] if hasattr(val,"value") else val
errs=[(k,val.value[0,0]) for k,val in sol.items() if hasattr(val,"value") and isinstance(val.value[0,0],str) and str(val.value[0,0]).startswith("#") and val.value.size==1]
print("errors:", errs[:10], len(errs))
checks = {("LUNA","B7"):9000,("LUNA","B8"):312+188+210+50,("LUNA","C14"):None}
print("Venituri ian", v("Luna","B7"), "| Cheltuieli ian", v("Luna","B8"))
print("Luna A20/C20 (mâncare):", v("Luna","A20"), v("Luna","C20"))
print("Luna A16/C16 (curent):", v("Luna","A16"), v("Luna","C16"), v("Luna","E16"))
print("Fără categorie:", [ (k,val.value[0,0]) for k,val in sol.items() if "LUNA'!C" in k.upper() and k.upper().endswith("C45")])
print("Anul Curent Ian/Feb:", v("Anul","B7"), v("Anul","C7"))
print("Anuale E4:", v("Anuale","E4"), "Setări C26:", v("Setări","C26"))
print("Luna C5:", v("Luna","C5"), "fond tinta", v("Luna","B49"))
