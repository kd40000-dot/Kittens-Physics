#!/usr/bin/env python3
"""Run the original Alpha47 bundled-React fixture against Alpha48's real MathLive fields."""
from pathlib import Path
import os, sys
p=Path(sys.argv[1]).resolve()
os.environ["KG_PUBLIC"]=str(Path(sys.argv[2]).resolve())
s=p.read_text()
def replace(old,new):
    global s
    assert old in s,old[:100]
    s=s.replace(old,new)
replace("P=Path('/tmp/kg47/assets/public')","P=Path(os.environ['KG_PUBLIC'])")
replace("'mobile/css/theme_dracula.css'])","'mobile/css/theme_dracula.css','mobile/css/math-editor.css'])")
replace("executable_path='/usr/bin/chromium'","executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium')")
replace("page.set_content('<style>'","page.set_content('<base href=\"https://kg.local/\"><style>'")
replace("page.add_script_tag(path=str(P/'mobile/jsx/widgets/widgets.jsx.js'));","page.add_script_tag(path=str(P/'lib/mathlive/mathlive.min.js'));page.add_script_tag(path=str(P/'lib/math-editor.js'));page.add_script_tag(path=str(P/'lib/math-answer-adapter.js'));page.add_script_tag(path=str(P/'mobile/jsx/widgets/widgets.jsx.js'));")
replace("""inp=center.locator('.kg-physics-input-grid input').last
 inp.fill(str(coeff*2)+'/2')
 assert center.locator('.kg-symbolic-preview .katex').count()>0""","""inp=center.locator('.kg-physics-input-grid math-field').last
 def enter(locator,latex):
  locator.scroll_into_view_if_needed();locator.click(force=True)
  page.locator('#game-keyboard').wait_for(state='visible')
  page.locator('[data-tool=selectAll]').click()
  page.evaluate('(latex)=>{const f=document.getElementById(document.getElementById("game-keyboard").dataset.target); f.insert(latex,{mode:"math"});f.dispatchEvent(new Event("input",{bubbles:true}));}',latex)
  page.locator('[data-tool=hide]').click()
 enter(inp,r'\\frac{'+str(coeff*2)+'}{2}')
 assert center.locator('.kg-symbolic-preview').count()==0""")
replace("panel.get_by_label('Symbolic answer',exact=True)","panel.locator('math-field[aria-label=\"Symbolic answer\"]')")
replace("center.get_by_label('Numerical answer',exact=True)","center.locator('math-field[aria-label=\"Numerical answer\"]')")
replace("entry.fill('P*L/2-L^2')","enter(entry,r'\\frac{PL}{2}-L^2')")
replace("assert panel.locator('.kg-symbolic-preview .katex').count()>0","assert panel.locator('.kg-symbolic-preview').count()==0")
replace("entry.fill('L^2')","enter(entry,'L^2')")
replace("assert panel.locator('.katex').count()>=3","assert panel.locator('.katex').count()>=2")
replace("entry.fill(str(val*2)+'/2')","enter(entry,r'\\frac{'+str(val*2)+'}{2}')")
replace("assert center.locator('.kg-symbolic-preview .katex').count()>0","assert center.locator('.kg-symbolic-preview').count()==0")
replace("PASS bundled React: numeric previews, canonical log, optional practice, exact equivalence, no state mutation, quiz verification","PASS bundled React + real MathLive: no duplicate previews, canonical log, optional practice, exact equivalence, no state mutation, quiz verification")
exec(compile(s,str(p),"exec"),{"__name__":"__main__"})
