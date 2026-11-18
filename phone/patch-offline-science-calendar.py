#!/usr/bin/env python3
"""Patch Kittens 1.6.1 Calendar.fastForward for persistent offline event fractions.
Call: python3 phone/patch-offline-science-calendar.py <assets/public/js/calendar.js>
"""
from pathlib import Path
import sys

def patch(text):
    def replace_one(old,new):
        nonlocal text
        count=text.count(old)
        if count!=1:
            raise ValueError(f"Expected 1 occurrence but found {count}: {old[:90]}")
        text=text.replace(old,new,1)
    replace_one("\tfastForward: function(daysOffset){",'''\t// Prevent short Android redshift intervals losing rare offline events.
\tkittensRoundOfflineEvent: function(daysTimesChance, kind){
\t\tvar key = kind === "meteor" ? "kittensMeteorCredit" : "kittensAstroCredit";
\t\tvar prev = Math.max(0, Math.min(1, Number(this[key]) || 0));
\t\tvar expected = Math.max(0, Number(daysTimesChance) || 0);
\t\tvar next = prev + expected;
\t\tvar count = Math.max(0, Math.floor(next + 0.5) - Math.floor(prev + 0.5));
\t\tthis[key] = next % 1;
\t\treturn count;
\t},
\tfastForward: function(daysOffset){''')
    replace_one('numberEvents = Math.round(daysOffset * eventChance * autoChance);',
                'numberEvents = this.kittensRoundOfflineEvent(daysOffset * eventChance * autoChance, "astro");')
    replace_one('numberEvents = Math.round(daysOffset * (baseChance + iwChance) / 10000);',
                'numberEvents = this.kittensRoundOfflineEvent(daysOffset * (baseChance + iwChance) / 10000, "meteor");')
    replace_one('''\t\tthis.cycleYear = 0;
\t\tthis.futureSeasonTemporalParadox = -1; //Now unused''', '''\t\tthis.cycleYear = 0;
\t\tthis.kittensAstroCredit = 0;
\t\tthis.kittensMeteorCredit = 0;
\t\tthis.futureSeasonTemporalParadox = -1; //Now unused''')
    replace_one('''\t\t\tcryptoPrice: this.cryptoPrice
''','''\t\t\tcryptoPrice: this.cryptoPrice,
\t\t\tkittensAstroCredit: this.kittensAstroCredit || 0,
\t\t\tkittensMeteorCredit: this.kittensMeteorCredit || 0
''')
    replace_one('''\t\t\tthis.cryptoPrice = saveData.calendar.cryptoPrice || 1000;
''','''\t\t\tthis.cryptoPrice = saveData.calendar.cryptoPrice || 1000;
\t\t\tthis.kittensAstroCredit = Math.max(0, Math.min(1, Number(saveData.calendar.kittensAstroCredit) || 0));
\t\t\tthis.kittensMeteorCredit = Math.max(0, Math.min(1, Number(saveData.calendar.kittensMeteorCredit) || 0));
''')
    return text

if __name__=="__main__":
    if len(sys.argv)!=2:raise SystemExit("Usage: patch-offline-science-calendar.py <calendar.js>")
    p=Path(sys.argv[1]);p.write_text(patch(p.read_text()))
