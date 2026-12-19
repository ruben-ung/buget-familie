import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule
from openpyxl.comments import Comment
from datetime import date

OUT = sys.argv[1]
F = "Arial"
INK, PAPER = "141414", "F3F3F0"
fill_in = PatternFill("solid", fgColor="FFF59D")      # celule de completat
fill_head = PatternFill("solid", fgColor=INK)
fill_band = PatternFill("solid", fgColor="E7E7E1")
thin = Side(style="thin", color="D6D6D0")
LEI = '#,##0" lei";-#,##0" lei";"-"'
PCT = '0%;-0%;"-"'
DATEF = 'DD.MM.YYYY'

def head(ws, row, labels, col=1):
    for i, t in enumerate(labels):
        c = ws.cell(row=row, column=col + i, value=t)
        c.font = Font(name=F, bold=True, color="FFFFFF", size=11)
        c.fill = fill_head
        c.alignment = Alignment(vertical="center", wrap_text=True)
    ws.row_dimensions[row].height = 30

def title(ws, text, sub=None):
    ws["A1"] = text; ws["A1"].font = Font(name=F, bold=True, size=18, color=INK)
    if sub: ws["A2"] = sub; ws["A2"].font = Font(name=F, size=11, color="4A4B46")
    ws.sheet_view.showGridLines = False

def inp(c, fmt=None):
    c.fill = fill_in; c.font = Font(name=F, color="0000FF")
    if fmt: c.number_format = fmt

def body(c, fmt=None, bold=False):
    c.font = Font(name=F, bold=bold)
    if fmt: c.number_format = fmt
    c.border = Border(bottom=thin)

wb = Workbook()

# ---------- Start ----------
st = wb.active; st.title = "Start"
title(st, "Bugetul familiei, în lei", "Un loc pentru tot ce intră și iese din casă. Merge în Excel și în Google Sheets.")
steps = [
 ("1. Setări", "Scrie venitul și cât vrei să cheltui lunar pe fiecare categorie. Marchează cu Da ce e esențial (chirie, mâncare, facturi)."),
 ("2. Anuale", "Trece costurile care vin o dată pe an: RCA, ITP, impozitul pe casă și mașină, rovinieta, cadourile de Crăciun, vacanța. Tabelul îți spune cât să pui deoparte în fiecare lună."),
 ("3. Cheltuieli", "La fiecare plată: data, ce ai cumpărat, categoria (o alegi din listă) și suma. Durează 10 secunde."),
 ("4. Venituri", "Salariile, alocația, tichetele de masă și orice alt ban care intră."),
 ("5. Luna", "Alege anul și luna. Vezi cât ai plănuit, cât ai cheltuit și cât îți mai rămâne, pe fiecare categorie."),
 ("6. Anul", "Toate lunile una lângă alta, ca să vezi unde se duc banii pe tot anul."),
]
for i, (a, b) in enumerate(steps):
    r = 4 + i
    st.cell(row=r, column=1, value=a).font = Font(name=F, bold=True, size=12)
    c = st.cell(row=r, column=2, value=b); c.font = Font(name=F, size=12); c.alignment = Alignment(wrap_text=True, vertical="top")
    st.row_dimensions[r].height = 48
st["A11"] = "Completezi doar celulele galbene."; st["A11"].font = Font(name=F, bold=True, size=12)
st["A11"].fill = fill_in
st["A12"] = "Restul se calculează singur. Rândurile marcate „exemplu” le poți șterge."
st["A12"].font = Font(name=F, size=12)
st["A14"] = "Google Sheets: Fișier → Importă → Încarcă acest fișier → Înlocuiește foaia de calcul."
st["A14"].font = Font(name=F, size=11, color="4A4B46")
st.column_dimensions["A"].width = 16; st.column_dimensions["B"].width = 95

# ---------- Setări ----------
se = wb.create_sheet("Setări")
title(se, "Setări", "Venitul obișnuit și bugetul lunar pe categorii. Completează celulele galbene.")
cats = [
 ("Locuință","Chirie sau rată la casă",2000,"Da"),
 ("Locuință","Întreținere",350,"Da"),
 ("Facturi","Curent",200,"Da"),
 ("Facturi","Gaz / căldură",300,"Da"),
 ("Facturi","Apă",80,"Da"),
 ("Facturi","Internet, TV, telefon",120,"Da"),
 ("Mâncare","Cumpărături de mâncare",1800,"Da"),
 ("Mâncare","Mâncat în oraș / livrări",300,"Nu"),
 ("Transport","Benzină / motorină",600,"Da"),
 ("Transport","Abonament transport, taxi",100,"Nu"),
 ("Copii","Grădiniță, școală, meditații",400,"Da"),
 ("Copii","Haine și jucării copii",200,"Nu"),
 ("Sănătate","Medicamente, analize, dentist",150,"Da"),
 ("Credite","Rate (bancă, IFN, cumpărături în rate)",0,"Da"),
 ("Personal","Haine și încălțăminte",200,"Nu"),
 ("Personal","Îngrijire, frizer, cosmetice",150,"Nu"),
 ("Personal","Abonamente (Netflix, Spotify, sală)",100,"Nu"),
 ("Casă","Produse pentru casă și curățenie",200,"Nu"),
 ("Distracție","Ieșiri, hobby-uri",300,"Nu"),
 ("Cadouri","Zile de naștere, nunți, botezuri",150,"Nu"),
 ("Economii","Fond de urgență",500,"Nu"),
 ("Economii","Pus deoparte pentru costuri anuale",None,"Nu"),
 ("Altele","Altele",200,"Nu"),
]
head(se, 4, ["Grup","Categorie","Buget lunar","Esențial?"])
for i,(g,c,b,e) in enumerate(cats):
    r = 5 + i
    body(se.cell(row=r,column=1,value=g)); cc = se.cell(row=r,column=2,value=c); inp(cc); cc.border=Border(bottom=thin)
    bc = se.cell(row=r,column=3)
    if b is None:
        bc.value = "=Anuale!E4"; body(bc, LEI)
        bc.comment = Comment("Vine automat din foaia Anuale: totalul pe an împărțit la 12.", "Buget")
    else:
        bc.value = b; inp(bc, LEI)
    ec = se.cell(row=r,column=4,value=e); inp(ec)
CAT_FIRST, CAT_LAST = 5, 5 + len(cats) - 1 + 7   # 7 rânduri libere pentru categorii noi
for r in range(5 + len(cats), CAT_LAST + 1):
    for col in (2,3,4): inp(se.cell(row=r,column=col), LEI if col==3 else None)
tr = CAT_LAST + 1
se.cell(row=tr,column=2,value="Total buget lunar").font = Font(name=F,bold=True)
c = se.cell(row=tr,column=3,value=f"=SUM(C{CAT_FIRST}:C{CAT_LAST})"); body(c, LEI, True)
se.cell(row=CAT_LAST+3,column=2,value="Ai rânduri galbene libere mai sus pentru categoriile tale. Apar automat în liste și rapoarte.").font=Font(name=F,size=10,color="4A4B46")
dv_e = DataValidation(type="list", formula1='"Da,Nu"', allow_blank=True)
se.add_data_validation(dv_e); dv_e.add(f"D{CAT_FIRST}:D{CAT_LAST}")
for col,w in zip("ABCD",(14,40,16,12)): se.column_dimensions[col].width = w
se.freeze_panes = "A5"
CATS = f"Setări!$B${CAT_FIRST}:$B${CAT_LAST}"

# venit obișnuit
se["F4"] = "Venit lunar obișnuit"; se["F4"].font = Font(name=F,bold=True,color="FFFFFF"); se["F4"].fill = fill_head
se["G4"].fill = fill_head
incomes = [("Salariu net 1",5000),("Salariu net 2",4000),("Alocația copiilor",0),("Tichete de masă",0),("Alte venituri",0)]
for i,(n,v) in enumerate(incomes):
    r = 5+i; body(se.cell(row=r,column=6,value=n)); inp(se.cell(row=r,column=7,value=v), LEI)
se["F10"] = "Total venit"; se["F10"].font = Font(name=F,bold=True)
se["G10"] = "=SUM(G5:G9)"; body(se["G10"], LEI, True)
se["F11"] = "Rămâne după buget"; se["F11"].font = Font(name=F,bold=True)
se["G11"] = f"=G10-C{tr}"; body(se["G11"], LEI, True)
se.column_dimensions["E"].width = 4; se.column_dimensions["F"].width = 24; se.column_dimensions["G"].width = 16
se["F13"] = "Exemplu: salariile sunt orientative, pune-le pe ale voastre."; se["F13"].font=Font(name=F,size=10,color="4A4B46")

# ---------- Anuale ----------
an = wb.create_sheet("Anuale")
title(an, "Costuri anuale", "Ce plătești o dată pe an. Le împarți la 12 și nu te mai prind nepregătit.")
head(an, 6, ["Cost","Sumă pe an","Luna (1–12)","Pe lună"])
anuale = [("RCA mașină",1500,3),("ITP",200,3),("Rovinietă",140,1),("Impozit casă",400,3),("Impozit mașină",300,3),
          ("Asigurare locuință (PAD + facultativă)",250,6),("Cadouri de Crăciun",1200,12),("Paște",500,4),("Vacanța de vară",4000,7),("Rechizite, început de școală",600,9)]
A_FIRST, A_LAST = 7, 7 + len(anuale) - 1 + 8
for i,(n,s,m) in enumerate(anuale):
    r = 7+i; inp(an.cell(row=r,column=1,value=n)); inp(an.cell(row=r,column=2,value=s),LEI); inp(an.cell(row=r,column=3,value=m))
for r in range(7+len(anuale), A_LAST+1):
    for col in (1,2,3): inp(an.cell(row=r,column=col), LEI if col==2 else None)
for r in range(A_FIRST, A_LAST+1):
    body(an.cell(row=r,column=4,value=f'=IF(B{r}="","",B{r}/12)'), LEI)
an["D4"] = "De pus deoparte lunar:"; an["D4"].font = Font(name=F,bold=True); an["D4"].alignment = Alignment(horizontal="right")
an["E4"] = f"=SUM(D{A_FIRST}:D{A_LAST})"; body(an["E4"], LEI, True)
an["A4"] = "Total pe an:"; an["A4"].font = Font(name=F,bold=True)
an["B4"] = f"=SUM(B{A_FIRST}:B{A_LAST})"; body(an["B4"], LEI, True)
an.cell(row=A_LAST+2,column=1,value="Sumele sunt exemple. Pune-le pe ale voastre.").font=Font(name=F,size=10,color="4A4B46")
dv_m = DataValidation(type="whole", operator="between", formula1="1", formula2="12", allow_blank=True,
                      error="Scrie luna ca număr de la 1 la 12.", showErrorMessage=True)
an.add_data_validation(dv_m); dv_m.add(f"C{A_FIRST}:C{A_LAST}")
for col,w in zip("ABCDE",(40,16,13,14,16)): an.column_dimensions[col].width = w

# ---------- Cheltuieli ----------
ch = wb.create_sheet("Cheltuieli")
title(ch, "Cheltuieli", "Un rând pentru fiecare plată. Categoria o alegi din listă.")
head(ch, 4, ["Data","Ce ai cumpărat","Categorie","Sumă","Cine a plătit","Cum ai plătit"])
N = int(sys.argv[2]) if len(sys.argv) > 2 else 3000
E_FIRST, E_LAST = 5, 5 + N - 1
for r in range(E_FIRST, E_LAST+1):
    ch.cell(row=r,column=1).number_format = DATEF
    ch.cell(row=r,column=4).number_format = LEI
for col in range(1,7):
    for r in range(E_FIRST, E_FIRST+1): pass
ex = [date(2027,1,3),"Lidl, cumpărături săptămânale (exemplu)","Cumpărături de mâncare",312,"Ana","Card"]
for i,v in enumerate(ex):
    c = ch.cell(row=E_FIRST,column=1+i,value=v); c.font = Font(name=F,color="0000FF")
ch.cell(row=E_FIRST,column=1).number_format = DATEF; ch.cell(row=E_FIRST,column=4).number_format = LEI
dv_c = DataValidation(type="list", formula1=f"={CATS}", allow_blank=True,
                      error="Alege o categorie din listă (o poți adăuga în Setări).", showErrorMessage=True)
dv_p = DataValidation(type="list", formula1='"Card,Cash,Tichete de masă,Transfer"', allow_blank=True)
dv_d = DataValidation(type="date", operator="greaterThan", formula1="36526", allow_blank=True,
                      error="Scrie data ca zi.lună.an, de exemplu 03.01.2027.", showErrorMessage=True)
for dv in (dv_c,dv_p,dv_d): ch.add_data_validation(dv)
dv_c.add(f"C{E_FIRST}:C{E_LAST}"); dv_p.add(f"F{E_FIRST}:F{E_LAST}"); dv_d.add(f"A{E_FIRST}:A{E_LAST}")
for col,w in zip("ABCDEF",(13,42,36,13,16,18)): ch.column_dimensions[col].width = w
ch.freeze_panes = "A5"; ch.auto_filter.ref = f"A4:F{E_LAST}"

# ---------- Venituri ----------
ve = wb.create_sheet("Venituri")
title(ve, "Venituri", "Tot ce intră: salarii, alocație, tichete, bani din alte surse.")
head(ve, 4, ["Data","Sursa","Sumă","Cine"])
V_FIRST, V_LAST = 5, 5 + (600 if N >= 600 else N) - 1
for r in range(V_FIRST, V_LAST+1):
    ve.cell(row=r,column=1).number_format = DATEF; ve.cell(row=r,column=3).number_format = LEI
for i,v in enumerate([date(2027,1,10),"Salariu (exemplu)",5000,"Ana"]):
    c = ve.cell(row=V_FIRST,column=1+i,value=v); c.font = Font(name=F,color="0000FF")
ve.cell(row=V_FIRST,column=1).number_format = DATEF; ve.cell(row=V_FIRST,column=3).number_format = LEI
dv_d2 = DataValidation(type="date", operator="greaterThan", formula1="36526", allow_blank=True,
                       error="Scrie data ca zi.lună.an, de exemplu 10.01.2027.", showErrorMessage=True)
ve.add_data_validation(dv_d2); dv_d2.add(f"A{V_FIRST}:A{V_LAST}")
for col,w in zip("ABCD",(13,36,14,16)): ve.column_dimensions[col].width = w
ve.freeze_panes = "A5"

EA, EC, ED = (f"Cheltuieli!$A${E_FIRST}:$A${E_LAST}", f"Cheltuieli!$C${E_FIRST}:$C${E_LAST}", f"Cheltuieli!$D${E_FIRST}:$D${E_LAST}")
VA, VC = f"Venituri!$A${V_FIRST}:$A${V_LAST}", f"Venituri!$C${V_FIRST}:$C${V_LAST}"

# ---------- Luna ----------
lu = wb.create_sheet("Luna")
title(lu, "Luna", "Alege anul și luna în celulele galbene.")
lu["A4"] = "Anul"; lu["B4"] = 2027; inp(lu["B4"])
lu["A5"] = "Luna (1–12)"; lu["B5"] = 1; inp(lu["B5"])
luni = '"Ianuarie","Februarie","Martie","Aprilie","Mai","Iunie","Iulie","August","Septembrie","Octombrie","Noiembrie","Decembrie"'
lu["C5"] = f'=IF(AND(B5>=1,B5<=12),INDEX({{{luni}}},B5),"scrie o lună de la 1 la 12")'
lu["C5"].font = Font(name=F,bold=True,size=12)
for a in ("A4","A5"): lu[a].font = Font(name=F,bold=True)
dv_m2 = DataValidation(type="whole", operator="between", formula1="1", formula2="12", showErrorMessage=True,
                       error="Luna e un număr de la 1 la 12.")
lu.add_data_validation(dv_m2); dv_m2.add("B5")
START, END = "DATE($B$4,$B$5,1)", "DATE($B$4,$B$5+1,1)"
summary = [
 ("Venituri luna aceasta", f'=SUMIFS({VC},{VA},">="&{START},{VA},"<"&{END})', LEI),
 ("Cheltuieli luna aceasta", f'=SUMIFS({ED},{EA},">="&{START},{EA},"<"&{END})', LEI),
 ("Diferența", "=B7-B8", LEI),
 ("Cât ai economisit din venit", '=IF(B7=0,0,B9/B7)', PCT),
]
for i,(n,f,fmt) in enumerate(summary):
    r = 7+i; lu.cell(row=r,column=1,value=n).font = Font(name=F,bold=True)
    body(lu.cell(row=r,column=2,value=f), fmt, True)
lu["C9"] = '=IF(B9<0,"Ai cheltuit mai mult decât a intrat","")'; lu["C9"].font = Font(name=F,bold=True,color="B00020")

head(lu, 13, ["Categorie","Plănuit","Cheltuit","Rămas","Folosit"])
for i in range(CAT_LAST - CAT_FIRST + 1):
    r = 14 + i; sr = CAT_FIRST + i
    body(lu.cell(row=r,column=1,value=f'=IF(Setări!B{sr}="","",Setări!B{sr})'))
    body(lu.cell(row=r,column=2,value=f'=IF(A{r}="","",Setări!C{sr})'), LEI)
    body(lu.cell(row=r,column=3,value=f'=IF(A{r}="","",SUMIFS({ED},{EC},A{r},{EA},">="&{START},{EA},"<"&{END}))'), LEI)
    body(lu.cell(row=r,column=4,value=f'=IF(A{r}="","",B{r}-C{r})'), LEI)
    body(lu.cell(row=r,column=5,value=f'=IF(OR(A{r}="",N(B{r})=0),"",C{r}/B{r})'), PCT)
L_LAST = 14 + (CAT_LAST - CAT_FIRST)
tl = L_LAST + 1
lu.cell(row=tl,column=1,value="Total").font = Font(name=F,bold=True)
for col,letter in ((2,"B"),(3,"C"),(4,"D")):
    body(lu.cell(row=tl,column=col,value=f"=SUM({letter}14:{letter}{L_LAST})"), LEI, True)
body(lu.cell(row=tl,column=5,value=f'=IF(B{tl}=0,"",C{tl}/B{tl})'), PCT, True)
nec = tl + 1
lu.cell(row=nec,column=1,value="Fără categorie (verifică foaia Cheltuieli)").font = Font(name=F,size=10,color="4A4B46")
body(lu.cell(row=nec,column=3,value=f"=B8-C{tl}"), LEI)
rng = f"E14:E{tl}"
lu.conditional_formatting.add(rng, CellIsRule(operator="greaterThan", formula=["1"], fill=PatternFill("solid", fgColor="F4C7C3")))
lu.conditional_formatting.add(rng, CellIsRule(operator="between", formula=["0.85","1"], fill=PatternFill("solid", fgColor="FCE8B2")))
lu.conditional_formatting.add(f"D14:D{tl}", CellIsRule(operator="lessThan", formula=["0"], font=Font(name=F,color="B00020",bold=True)))
# fond de urgență
fu = nec + 3
lu.cell(row=fu,column=1,value="Fondul de urgență").font = Font(name=F,bold=True,size=13)
rows_fu = [
 ("Cheltuieli esențiale pe lună", f'=SUMIFS(Setări!$C${CAT_FIRST}:$C${CAT_LAST},Setări!$D${CAT_FIRST}:$D${CAT_LAST},"Da")', LEI, False),
 ("Câte luni vrei să acopere", 6, None, True),
 ("Ținta", f"=B{fu+1}*B{fu+2}", LEI, False),
 ("Cât ai strâns acum", 0, LEI, True),
 ("Cât ai din țintă", f'=IF(B{fu+3}=0,0,B{fu+4}/B{fu+3})', PCT, False),
]
for i,(n,v,fmt,is_in) in enumerate(rows_fu):
    r = fu+1+i; lu.cell(row=r,column=1,value=n).font = Font(name=F)
    c = lu.cell(row=r,column=2,value=v)
    if is_in: inp(c, fmt)
    else: body(c, fmt, True)
for col,w in zip("ABCDE",(40,16,16,16,12)): lu.column_dimensions[col].width = w

# ---------- Anul ----------
yr = wb.create_sheet("Anul")
title(yr, "Anul", "Cheltuielile pe luni, pentru anul ales în foaia Luna.")
lun = ["Ian","Feb","Mar","Apr","Mai","Iun","Iul","Aug","Sep","Oct","Noi","Dec"]
head(yr, 4, ["Categorie"] + lun + ["Total an","Medie pe lună"])
from openpyxl.utils import get_column_letter as L
Y = "Luna!$B$4"
for i in range(CAT_LAST - CAT_FIRST + 1):
    r = 5 + i; sr = CAT_FIRST + i
    body(yr.cell(row=r,column=1,value=f'=IF(Setări!B{sr}="","",Setări!B{sr})'))
    for m in range(1,13):
        f = f'=IF($A{r}="","",SUMIFS({ED},{EC},$A{r},{EA},">="&DATE({Y},{m},1),{EA},"<"&DATE({Y},{m+1},1)))'
        body(yr.cell(row=r,column=1+m,value=f), LEI)
    body(yr.cell(row=r,column=14,value=f'=IF($A{r}="","",SUM(B{r}:M{r}))'), LEI, True)
    body(yr.cell(row=r,column=15,value=f'=IF($A{r}="","",N{r}/12)'), LEI)
Y_LAST = 5 + (CAT_LAST - CAT_FIRST); yt = Y_LAST + 1
yr.cell(row=yt,column=1,value="Total cheltuieli").font = Font(name=F,bold=True)
for col in range(2,16):
    body(yr.cell(row=yt,column=col,value=f"=SUM({L(col)}5:{L(col)}{Y_LAST})"), LEI, True)
yr.cell(row=yt+1,column=1,value="Venituri").font = Font(name=F,bold=True)
for m in range(1,13):
    body(yr.cell(row=yt+1,column=1+m,value=f'=SUMIFS({VC},{VA},">="&DATE({Y},{m},1),{VA},"<"&DATE({Y},{m+1},1))'), LEI, True)
body(yr.cell(row=yt+1,column=14,value=f"=SUM(B{yt+1}:M{yt+1})"), LEI, True)
yr.cell(row=yt+2,column=1,value="Rămas").font = Font(name=F,bold=True)
for col in range(2,15):
    body(yr.cell(row=yt+2,column=col,value=f"={L(col)}{yt+1}-{L(col)}{yt}"), LEI, True)
yr.column_dimensions["A"].width = 38
for col in range(2,16): yr.column_dimensions[L(col)].width = 11
yr.column_dimensions["N"].width = 13; yr.column_dimensions["O"].width = 14
yr.freeze_panes = "B5"

for ws in wb.worksheets:
    ws.sheet_properties.tabColor = INK
    for row in ws.iter_rows():
        for c in row:
            if c.font and c.font.name != F:
                c.font = Font(name=F, bold=c.font.bold, color=c.font.color, size=c.font.size)
wb.save(OUT); print("ok", OUT)
